import { z } from "zod";

function isValidIanaTimeZone(tz: string): boolean {
  try {
    Intl.DateTimeFormat(undefined, { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

export const patchUsersMeSchema = z
  .object({
    name: z
      .string()
      .max(120)
      .optional()
      .transform((s) => (s === undefined ? undefined : s.trim())),
    timezone: z.string().max(100).nullable().optional(),
    weekStartsOn: z.enum(["monday", "sunday"]).nullable().optional(),
  })
  .refine(
    (o) =>
      o.name !== undefined ||
      o.timezone !== undefined ||
      o.weekStartsOn !== undefined,
    { message: "At least one field required" }
  )
  .refine(
    (o) => {
      if (o.timezone === undefined || o.timezone === null) return true;
      return isValidIanaTimeZone(o.timezone);
    },
    { message: "Invalid timezone", path: ["timezone"] }
  );

export type PatchUsersMeBody = z.infer<typeof patchUsersMeSchema>;
