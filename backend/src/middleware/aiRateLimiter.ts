import type { NextFunction, Request, Response } from "express";
import type { Options } from "express-rate-limit";
import rateLimit from "express-rate-limit";

function aiLimitHandler(
  _req: Request,
  res: Response,
  _next: NextFunction,
  options: Options
): void {
  res.status(options.statusCode).json({
    error: {
      message: "Too many AI requests, try again later",
      code: "AI_RATE_LIMITED",
    },
  });
}

export const aiRateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 15,
  standardHeaders: true,
  legacyHeaders: false,
  handler: aiLimitHandler,
});
