/** Versioned prompt — change suffix when updating behavior. */

export function buildGoalOutlinePrompt(input: {
  goalTitle: string;
  goalDescription?: string;
  startDate?: string;
  targetDate?: string;
  extraContext?: string;
}): string {
  const lines = [
    "You are a learning and career coach. The user has a goal. Produce a practical study/learning outline.",
    "",
    "Return ONLY valid JSON (no markdown fences, no commentary) with this exact shape:",
    '{"sections":[{"title":"string","items":["string",...]},...]}',
    "",
    "Rules:",
    "- 3 to 8 sections, each with 3 to 10 concise bullet items.",
    "- Items are actionable steps (verbs), not vague wishes.",
    "- Order sections from foundations to advanced.",
    "",
    `Goal title: ${input.goalTitle}`,
  ];
  if (input.goalDescription) {
    lines.push(`Goal description: ${input.goalDescription}`);
  }
  if (input.startDate || input.targetDate) {
    lines.push(
      `Timeline: ${input.startDate ?? "?"} → ${input.targetDate ?? "?"}`
    );
  }
  if (input.extraContext?.trim()) {
    lines.push(`Extra context from user: ${input.extraContext.trim()}`);
  }
  return lines.join("\n");
}
