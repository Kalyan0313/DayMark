import type { NextFunction, Request, Response } from "express";
import type { Options } from "express-rate-limit";
import rateLimit from "express-rate-limit";

function rateLimitJson(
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

/** Login / register (credential stuffing protection). */
export const authCredentialsLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  handler: rateLimitJson,
});

/** Refresh token rotation (per cookie). */
export const authRefreshLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
  handler: rateLimitJson,
});

/** Logout (cheap; still bounded). */
export const authLogoutLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 60,
  standardHeaders: true,
  legacyHeaders: false,
  handler: rateLimitJson,
});
