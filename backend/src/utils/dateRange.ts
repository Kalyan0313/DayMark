import { isDateOnlyString } from "./dateOnly";

/** Inclusive range of calendar days as YYYY-MM-DD strings. */
export function eachDateInRange(from: string, to: string): string[] {
  if (!isDateOnlyString(from) || !isDateOnlyString(to)) {
    throw new Error("Invalid date range");
  }
  if (from > to) {
    return [];
  }
  const out: string[] = [];
  let cur = from;
  while (cur <= to) {
    out.push(cur);
    cur = addCalendarDay(cur, 1);
  }
  return out;
}

function addCalendarDay(dateStr: string, delta: number): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(y, m - 1, d + delta);
  const yy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, "0");
  const dd = String(dt.getDate()).padStart(2, "0");
  return `${yy}-${mm}-${dd}`;
}
