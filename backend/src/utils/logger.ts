import { env } from "../config/env";

type LogLevel = "info" | "warn" | "error" | "debug";

function line(level: LogLevel, msg: string, meta?: Record<string, unknown>): string {
  const payload: Record<string, unknown> = {
    ts: new Date().toISOString(),
    level,
    msg,
    ...meta,
  };
  return env.NODE_ENV === "production"
    ? JSON.stringify(payload)
    : JSON.stringify(payload, null, 2);
}

export const logger = {
  info(msg: string, meta?: Record<string, unknown>): void {
    console.log(line("info", msg, meta));
  },
  warn(msg: string, meta?: Record<string, unknown>): void {
    console.warn(line("warn", msg, meta));
  },
  error(msg: string, meta?: Record<string, unknown>): void {
    console.error(line("error", msg, meta));
  },
};
