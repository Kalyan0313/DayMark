import { z } from "zod";

const dateOnly = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD");

const objectIdStr = z.string().regex(/^[a-f\d]{24}$/i, "Invalid id");

export const createTaskSchema = z.object({
  date: dateOnly,
  title: z.string().trim().min(1).max(500),
  status: z.enum(["pending", "done", "skipped", "partial"]).optional(),
  goalId: objectIdStr.optional(),
  outlineItemId: z.string().max(200).optional(),
  estimatedMinutes: z.number().int().min(0).max(24 * 60).optional(),
  actualMinutes: z.number().int().min(0).max(24 * 60).optional(),
});

export const updateTaskSchema = z
  .object({
    title: z.string().trim().min(1).max(500).optional(),
    status: z.enum(["pending", "done", "skipped", "partial"]).optional(),
    goalId: objectIdStr.optional().nullable(),
    outlineItemId: z.string().max(200).optional().nullable(),
    estimatedMinutes: z.number().int().min(0).max(24 * 60).optional().nullable(),
    actualMinutes: z.number().int().min(0).max(24 * 60).optional().nullable(),
    date: dateOnly.optional(),
  })
  .refine((o) => Object.keys(o).length > 0, {
    message: "At least one field required",
  });

export type CreateTaskBody = z.infer<typeof createTaskSchema>;
export type UpdateTaskBody = z.infer<typeof updateTaskSchema>;
