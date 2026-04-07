import { z } from "zod";

export const outlineSectionSchema = z.object({
  title: z.string().trim().min(1).max(300),
  items: z.array(z.string().trim().min(1).max(2000)).min(1).max(80),
});

export const saveOutlineSchema = z.object({
  sections: z.array(outlineSectionSchema).min(1).max(30),
  source: z.enum(["ai", "manual"]).optional(),
});

export const draftOutlineSchema = z.object({
  promptContext: z.string().max(8000).optional(),
});

export type SaveOutlineBody = z.infer<typeof saveOutlineSchema>;
export type DraftOutlineBody = z.infer<typeof draftOutlineSchema>;
