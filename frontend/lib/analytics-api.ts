import { apiFetch, readErrorMessage } from "./api";

export type DailyPoint = {
  date: string;
  tasksTotal: number;
  tasksDone: number;
  tasksDoneWithGoal: number;
  wastedMinutes: number | null;
};

export type AnalyticsSummary = {
  from: string;
  to: string;
  goalId: string | null;
  series: DailyPoint[];
};

export async function getAnalyticsSummary(params: {
  from: string;
  to: string;
  goalId?: string;
}): Promise<AnalyticsSummary> {
  const q = new URLSearchParams({
    from: params.from,
    to: params.to,
  });
  if (params.goalId) {
    q.set("goalId", params.goalId);
  }
  const res = await apiFetch(`/analytics/summary?${q.toString()}`, {
    method: "GET",
  });
  if (!res.ok) throw new Error(await readErrorMessage(res));
  const data = (await res.json()) as { summary: AnalyticsSummary };
  return data.summary;
}
