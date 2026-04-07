import { z } from "zod";

const dateOnly = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD");

export const createGoalSchema = z.object({
  title: z.string().trim().min(1).max(500),
  description: z.string().max(10000).optional(),
  status: z.enum(["active", "archived"]).optional(),
  startDate: dateOnly.optional(),
  targetDate: dateOnly.optional(),
});

export const updateGoalSchema = z
  .object({
    title: z.string().trim().min(1).max(500).optional(),
    description: z.string().max(10000).optional().nullable(),
    status: z.enum(["active", "archived"]).optional(),
    startDate: dateOnly.optional().nullable(),
    targetDate: dateOnly.optional().nullable(),
  })
  .refine((o) => Object.keys(o).length > 0, {
    message: "At least one field required",
  });

export type CreateGoalBody = z.infer<typeof createGoalSchema>;
export type UpdateGoalBody = z.infer<typeof updateGoalSchema>;
