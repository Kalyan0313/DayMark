import type { Types } from "mongoose";
import { HttpError } from "../../middleware/errorHandler";
import { buildGoalOutlinePrompt } from "./prompts/goal-outline-v1";
import { GeminiService } from "./gemini.service";
import { GoalRepository } from "./goal.repository";
import { OutlineRepository, type GoalOutlineDoc } from "./outline.repository";
import type { DraftOutlineBody, SaveOutlineBody } from "./outline.validation";

export type OutlineDto = {
  goalId: string;
  version: number;
  source: string;
  sections: { title: string; items: string[] }[];
  updatedAt: string;
};

function toDto(doc: GoalOutlineDoc): OutlineDto {
  return {
    goalId: doc.goalId.toString(),
    version: doc.version,
    source: doc.source,
    sections: doc.sections.map((s) => ({
      title: s.title,
      items: [...s.items],
    })),
    updatedAt: doc.updatedAt?.toISOString() ?? "",
  };
}

export class OutlineService {
  constructor(
    private readonly goals = new GoalRepository(),
    private readonly outlines = new OutlineRepository(),
    private readonly gemini = new GeminiService()
  ) {}

  async getOutline(
    userId: Types.ObjectId,
    goalId: Types.ObjectId
  ): Promise<OutlineDto | null> {
    const row = await this.outlines.findByGoalForUser(goalId, userId);
    if (!row) return null;
    return toDto(row);
  }

  async draftOutline(
    userId: Types.ObjectId,
    goalId: Types.ObjectId,
    body: DraftOutlineBody
  ): Promise<{ sections: { title: string; items: string[] }[] }> {
    const goal = await this.goals.findByIdForUser(goalId, userId);
    if (!goal) {
      throw new HttpError(404, "Goal not found");
    }

    const promptText = buildGoalOutlinePrompt({
      goalTitle: goal.title,
      goalDescription: goal.description,
      startDate: goal.startDate?.toISOString().slice(0, 10),
      targetDate: goal.targetDate?.toISOString().slice(0, 10),
      extraContext: body.promptContext,
    });

    return this.gemini.generateGoalOutlineFromPrompt(promptText);
  }

  async saveOutline(
    userId: Types.ObjectId,
    goalId: Types.ObjectId,
    body: SaveOutlineBody
  ): Promise<OutlineDto> {
    const goal = await this.goals.findByIdForUser(goalId, userId);
    if (!goal) {
      throw new HttpError(404, "Goal not found");
    }

    const existing = await this.outlines.findByGoalForUser(goalId, userId);
    const nextVersion = existing ? existing.version + 1 : 1;
    const source = body.source ?? "manual";

    const saved = await this.outlines.upsertForGoal(goalId, userId, {
      sections: body.sections,
      source,
      version: nextVersion,
    });
    return toDto(saved);
  }
}
