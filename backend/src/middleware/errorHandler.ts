import type { NextFunction, Request, Response } from "express";
import { env } from "../config/env";
import { logger } from "../utils/logger";

export class HttpError extends Error {
  constructor(
    public statusCode: number,
    message: string,
    public code?: string
  ) {
    super(message);
    this.name = "HttpError";
  }
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (res.headersSent) {
    return;
  }

  if (err instanceof HttpError) {
    const body: { error: { message: string; code?: string } } = {
      error: { message: err.message },
    };
    if (err.code) {
      body.error.code = err.code;
    }
    res.status(err.statusCode).json(body);
    return;
  }

  const message =
    err instanceof Error ? err.message : "Internal Server Error";
  const stack = err instanceof Error ? err.stack : undefined;
  logger.error("unhandled_error", {
    message,
    ...(env.NODE_ENV !== "production" && stack ? { stack } : {}),
  });
  res.status(500).json({
    error: {
      message: env.NODE_ENV === "production" ? "Internal Server Error" : message,
      code: "INTERNAL_ERROR",
    },
  });
}
