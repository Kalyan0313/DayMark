import { apiFetch, readErrorMessage } from "./api";

export type GoalTaskStat = {
  goalId: string;
  taskCount: number;
  lastActivityAt: string | null;
};

export async function getWorkspaceInsights(): Promise<{ goalStats: GoalTaskStat[] }> {
  const res = await apiFetch("/insights/workspace", { method: "GET" });
  if (!res.ok) throw new Error(await readErrorMessage(res));
  return (await res.json()) as { goalStats: GoalTaskStat[] };
}
