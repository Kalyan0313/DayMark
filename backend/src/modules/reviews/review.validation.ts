import { z } from "zod";

const dateOnly = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD");

const objectIdStr = z.string().regex(/^[a-f\d]{24}$/i, "Invalid task id");

export const upsertDayReviewSchema = z.object({
  date: dateOnly,
  completedTaskIds: z.array(objectIdStr).optional(),
  wastedTimeMinutes: z.number().int().min(0).max(24 * 60).optional().nullable(),
  reflection: z.string().max(10000).optional().nullable(),
  mood: z.number().int().min(1).max(5).optional().nullable(),
});

export type UpsertDayReviewBody = z.infer<typeof upsertDayReviewSchema>;
