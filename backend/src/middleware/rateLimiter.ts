import type { NextFunction, Request, Response } from "express";
import type { Options } from "express-rate-limit";
import rateLimit from "express-rate-limit";

function apiLimitHandler(
  _req: Request,
  res: Response,
  _next: NextFunction,
  options: Options
): void {
  res.status(options.statusCode).json({
    error: {
      message: "Too many requests, try again later",
      code: "RATE_LIMITED",
    },
  });
}

export const apiRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: true,
  legacyHeaders: false,
  handler: apiLimitHandler,
});
