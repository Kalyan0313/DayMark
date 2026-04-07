/** Default IANA zone when the user has not set one (app-wide “today”, quotes, nav). */
export const DEFAULT_USER_TIMEZONE = "Asia/Kolkata";

/** Local calendar date YYYY-MM-DD (browser local timezone). */
export function localDateString(d: Date = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/**
 * Calendar date YYYY-MM-DD in the given IANA timezone.
 * If `timeZone` is omitted or empty, uses {@link DEFAULT_USER_TIMEZONE}.
 */
export function getDateStringInTimeZone(
  d: Date = new Date(),
  timeZone?: string | null
): string {
  const tz = (timeZone?.trim() || DEFAULT_USER_TIMEZONE) as string;
  try {
    const formatter = new Intl.DateTimeFormat("en-CA", {
      timeZone: tz,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
    const parts = formatter.formatToParts(d);
    const y = parts.find((p) => p.type === "year")?.value;
    const m = parts.find((p) => p.type === "month")?.value;
    const day = parts.find((p) => p.type === "day")?.value;
    if (!y || !m || !day) return localDateString(d);
    return `${y}-${m}-${day}`;
  } catch {
    return localDateString(d);
  }
}

export function addDaysToDateString(dateStr: string, delta: number): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(y, m - 1, d + delta);
  return localDateString(dt);
}
