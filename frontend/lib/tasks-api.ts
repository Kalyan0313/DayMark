import { apiFetch, readErrorMessage } from "./api";

export type Task = {
  id: string;
  date: string;
  title: string;
  status: string;
  goalId?: string;
  outlineItemId?: string;
  estimatedMinutes?: number;
  actualMinutes?: number;
  createdAt: string;
  updatedAt: string;
};

export async function listTasks(date: string): Promise<Task[]> {
  const res = await apiFetch(`/tasks?date=${encodeURIComponent(date)}`, {
    method: "GET",
  });
  if (!res.ok) throw new Error(await readErrorMessage(res));
  const data = (await res.json()) as { tasks: Task[] };
  return data.tasks;
}

export async function createTask(body: {
  date: string;
  title: string;
  status?: string;
  goalId?: string;
  estimatedMinutes?: number;
  actualMinutes?: number;
}): Promise<Task> {
  const res = await apiFetch("/tasks", {
    method: "POST",
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(await readErrorMessage(res));
  const data = (await res.json()) as { task: Task };
  return data.task;
}

export async function updateTask(
  id: string,
  body: Partial<{
    title: string;
    status: "pending" | "done" | "skipped" | "partial";
    goalId: string | null;
    date: string;
    estimatedMinutes: number | null;
    actualMinutes: number | null;
  }>
): Promise<Task> {
  const res = await apiFetch(`/tasks/${id}`, {
    method: "PATCH",
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(await readErrorMessage(res));
  const data = (await res.json()) as { task: Task };
  return data.task;
}

export async function deleteTask(id: string): Promise<void> {
  const res = await apiFetch(`/tasks/${id}`, { method: "DELETE" });
  if (!res.ok) throw new Error(await readErrorMessage(res));
}
