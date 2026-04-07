import { apiFetch, readErrorMessage } from "./api";

export type Goal = {
  id: string;
  title: string;
  description?: string;
  status: string;
  startDate?: string;
  targetDate?: string;
  createdAt: string;
  updatedAt: string;
};

export async function listGoals(): Promise<Goal[]> {
  const res = await apiFetch("/goals", { method: "GET" });
  if (!res.ok) throw new Error(await readErrorMessage(res));
  const data = (await res.json()) as { goals: Goal[] };
  return data.goals;
}

export async function getGoal(id: string): Promise<Goal> {
  const res = await apiFetch(`/goals/${id}`, { method: "GET" });
  if (!res.ok) throw new Error(await readErrorMessage(res));
  const data = (await res.json()) as { goal: Goal };
  return data.goal;
}

export async function createGoal(body: {
  title: string;
  description?: string;
  startDate?: string;
  targetDate?: string;
}): Promise<Goal> {
  const res = await apiFetch("/goals", {
    method: "POST",
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(await readErrorMessage(res));
  const data = (await res.json()) as { goal: Goal };
  return data.goal;
}

export async function updateGoal(
  id: string,
  body: Partial<{
    title: string;
    description: string | null;
    status: "active" | "archived";
    startDate: string | null;
    targetDate: string | null;
  }>
): Promise<Goal> {
  const res = await apiFetch(`/goals/${id}`, {
    method: "PATCH",
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(await readErrorMessage(res));
  const data = (await res.json()) as { goal: Goal };
  return data.goal;
}

export async function deleteGoal(id: string): Promise<void> {
  const res = await apiFetch(`/goals/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error(await readErrorMessage(res));
}

export type OutlineSection = { title: string; items: string[] };

export type SavedOutline = {
  goalId: string;
  version: number;
  source: string;
  sections: OutlineSection[];
  updatedAt: string;
};

export async function getGoalOutline(goalId: string): Promise<SavedOutline | null> {
  const res = await apiFetch(`/goals/${goalId}/outline`, { method: "GET" });
  if (!res.ok) throw new Error(await readErrorMessage(res));
  const data = (await res.json()) as { outline: SavedOutline | null };
  return data.outline;
}

export async function draftGoalOutline(
  goalId: string,
  body?: { promptContext?: string }
): Promise<{ sections: OutlineSection[] }> {
  const res = await apiFetch(`/goals/${goalId}/outline/draft`, {
    method: "POST",
    body: JSON.stringify(body ?? {}),
  });
  if (!res.ok) throw new Error(await readErrorMessage(res));
  const data = (await res.json()) as { draft: { sections: OutlineSection[] } };
  return data.draft;
}

export async function saveGoalOutline(
  goalId: string,
  body: { sections: OutlineSection[]; source?: "ai" | "manual" }
): Promise<SavedOutline> {
  const res = await apiFetch(`/goals/${goalId}/outline`, {
    method: "PUT",
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(await readErrorMessage(res));
  const data = (await res.json()) as { outline: SavedOutline };
  return data.outline;
}
