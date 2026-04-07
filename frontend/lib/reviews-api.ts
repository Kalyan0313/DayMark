import { apiFetch, readErrorMessage } from "./api";

export type DayReview = {
  id: string;
  date: string;
  completedTaskIds: string[];
  wastedTimeMinutes?: number;
  reflection?: string;
  mood?: number;
  createdAt: string;
  updatedAt: string;
};

export async function getDayReview(date: string): Promise<DayReview | null> {
  const res = await apiFetch(
    `/reviews/day?date=${encodeURIComponent(date)}`,
    { method: "GET" }
  );
  if (!res.ok) throw new Error(await readErrorMessage(res));
  const data = (await res.json()) as { review: DayReview | null };
  return data.review;
}

export async function upsertDayReview(body: {
  date: string;
  completedTaskIds?: string[];
  wastedTimeMinutes?: number | null;
  reflection?: string | null;
  mood?: number | null;
}): Promise<DayReview> {
  const res = await apiFetch("/reviews/day", {
    method: "POST",
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(await readErrorMessage(res));
  const data = (await res.json()) as { review: DayReview };
  return data.review;
}
