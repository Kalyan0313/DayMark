import type { NextFunction, Request, Response } from "express";
import type { z } from "zod";
import { HttpError } from "./errorHandler";

export function validateBody<T>(schema: z.ZodSchema<T>) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      const first = parsed.error.issues[0];
      next(
        new HttpError(
          400,
          first?.message ?? "Invalid request body",
          "VALIDATION_ERROR"
        )
      );
      return;
    }
    req.body = parsed.data as Request["body"];
    next();
  };
}
