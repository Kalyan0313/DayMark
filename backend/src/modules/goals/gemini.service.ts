import { GoogleGenerativeAI } from "@google/generative-ai";
import { z } from "zod";
import { env } from "../../config/env";
import { HttpError } from "../../middleware/errorHandler";
import { outlineSectionSchema } from "./outline.validation";
import { logger } from "../../utils/logger";

const geminiOutlineSchema = z.object({
  sections: z.array(outlineSectionSchema).min(1).max(30),
});

function extractJsonObject(text: string): unknown {
  const trimmed = text.trim();
  const fence = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const raw = fence ? fence[1].trim() : trimmed;
  return JSON.parse(raw) as unknown;
}

function throwMappedGeminiError(err: unknown): never {
  const msg = err instanceof Error ? err.message : String(err);
  if (/429|Too Many Requests|quota exceeded|Quota exceeded|RESOURCE_EXHAUSTED/i.test(msg)) {
    throw new HttpError(
      429,
      "Gemini quota exceeded or rate limited. Wait a few minutes, switch GOOGLE_AI_MODEL (e.g. gemini-2.5-flash-lite or gemini-1.5-flash), or check billing and quotas in Google AI Studio.",
      "GEMINI_QUOTA"
    );
  }
  if (/404|not found|is not (found|supported)/i.test(msg) && /model/i.test(msg)) {
    throw new HttpError(
      400,
      `This model may be unavailable for your API key: ${env.GOOGLE_AI_MODEL}. Set GOOGLE_AI_MODEL to a model listed for your project in Google AI Studio.`,
      "GEMINI_MODEL"
    );
  }
  logger.error("gemini_request_failed", { message: msg.slice(0, 500) });
  throw new HttpError(
    502,
    "AI request failed. Try again later.",
    "GEMINI_ERROR"
  );
}

export class GeminiService {
  async generateGoalOutlineFromPrompt(
    promptText: string
  ): Promise<{ sections: { title: string; items: string[] }[] }> {
    if (!env.GOOGLE_AI_API_KEY) {
      throw new HttpError(
        503,
        "AI is not configured. Set GOOGLE_AI_API_KEY in the server environment."
      );
    }

    const genAI = new GoogleGenerativeAI(env.GOOGLE_AI_API_KEY);
    const model = genAI.getGenerativeModel({ model: env.GOOGLE_AI_MODEL });

    let result: Awaited<ReturnType<typeof model.generateContent>>;
    try {
      result = await model.generateContent(promptText);
    } catch (err) {
      throwMappedGeminiError(err);
    }

    const text = result.response.text();
    if (!text) {
      throw new HttpError(502, "Empty response from AI model");
    }

    let parsed: unknown;
    try {
      parsed = extractJsonObject(text);
    } catch {
      throw new HttpError(502, "AI returned invalid JSON");
    }

    const checked = geminiOutlineSchema.safeParse(parsed);
    if (!checked.success) {
      throw new HttpError(502, "AI response did not match the expected outline shape");
    }

    return { sections: checked.data.sections };
  }
}
