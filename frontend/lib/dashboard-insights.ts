import type { Goal } from "./goals-api";
import type { Task } from "./tasks-api";
import { addDaysToDateString } from "./date-utils";
import type { GoalTaskStat } from "./insights-api";

export const DEFAULT_STALE_GOAL_DAYS = 14;

export type DailyFocusSuggestion = {
  taskId: string;
  title: string;
  rationale: string;
};

export type StaleGoalInsight = {
  goalId: string;
  title: string;
  kind: "no_tasks" | "inactive";
  nudge: string;
  nextStep: string;
};

function daysUntilTarget(targetDate: string, today: string): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(targetDate) || !/^\d{4}-\d{2}-\d{2}$/.test(today)) return null;
  const a = new Date(targetDate + "T12:00:00").getTime();
  const b = new Date(today + "T12:00:00").getTime();
  if (Number.isNaN(a) || Number.isNaN(b)) return null;
  return Math.round((a - b) / (24 * 60 * 60 * 1000));
}

function buildGoalMap(goals: Goal[]): Map<string, Goal> {
  return new Map(goals.map((g) => [g.id, g]));
}

/**
 * Pick up to 3 pending tasks for today using deadlines, estimates, and week load.
 */
export function computeDailyFocusSuggestions(
  today: string,
  pendingToday: Task[],
  weekTasksByDate: Record<string, Task[]>,
  goals: Goal[],
  maxItems = 3
): DailyFocusSuggestion[] {
  const goalsById = buildGoalMap(goals);
  const dates = Array.from({ length: 7 }, (_, i) => addDaysToDateString(today, i));
  const counts = dates.map((d) => weekTasksByDate[d]?.length ?? 0);
  const sum = counts.reduce((a, b) => a + b, 0);
  const avg = sum / 7;
  const todayCount = weekTasksByDate[today]?.length ?? 0;
  const heavyDay = todayCount >= Math.max(7, avg * 1.25);

  type Scored = { task: Task; score: number; rationale: string };

  const scored: Scored[] = pendingToday.map((task) => {
    const goal = task.goalId ? goalsById.get(task.goalId) : undefined;
    const minutes = task.estimatedMinutes ?? 30;
    let score = 0;
    let rationale =
      "Highest-impact pending item based on deadlines and your estimated effort.";

    if (goal?.targetDate) {
      const du = daysUntilTarget(goal.targetDate, today);
      if (du !== null && du >= 0) {
        if (du <= 3) {
          score += 80;
          rationale = `Goal deadline is soon (${goal.targetDate}) — prioritize this.`;
        } else if (du <= 7) {
          score += 55;
          rationale = "Target date within a week — keep momentum on this goal.";
        } else if (du <= 30) {
          score += 25;
          rationale = "Deadline on the horizon — make visible progress today.";
        }
      }
    }

    score += Math.min(minutes, 240) * 0.12;

    if (heavyDay) {
      score += Math.min(minutes, 180) * 0.08;
      if (minutes >= 45 && rationale.includes("Highest-impact")) {
        rationale = "Busy week — tackle a larger block when your focus is strongest.";
      }
    } else {
      score += (150 - Math.min(minutes, 150)) * 0.04;
      if (pendingToday.length <= 2 && rationale.includes("Highest-impact")) {
        rationale = "Light day — advance something meaningful while you have bandwidth.";
      }
    }

    if (task.goalId && goal && rationale.includes("Highest-impact")) {
      rationale = "Linked to an active goal — protects long-term progress.";
    }

    return { task, score, rationale };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, maxItems).map((s) => ({
    taskId: s.task.id,
    title: s.task.title,
    rationale: s.rationale,
  }));
}

/**
 * Goals with no linked tasks, or no task activity within `staleDays` (calendar days).
 */
export function computeStaleGoalInsights(
  activeGoals: Goal[],
  goalStats: GoalTaskStat[],
  today: string,
  staleDays: number = DEFAULT_STALE_GOAL_DAYS
): StaleGoalInsight[] {
  const statMap = new Map(goalStats.map((s) => [s.goalId, s]));
  const out: StaleGoalInsight[] = [];
  for (const g of activeGoals) {
    const s = statMap.get(g.id);
    if (!s || s.taskCount === 0) {
      out.push({
        goalId: g.id,
        title: g.title,
        kind: "no_tasks",
        nudge: "No tasks linked to this goal yet.",
        nextStep: "Open your day board and add a small step linked to this goal.",
      });
      continue;
    }
    if (!s.lastActivityAt) continue;
    const lastDay = s.lastActivityAt.slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(lastDay)) continue;
    const t0 = new Date(today + "T12:00:00").getTime();
    const t1 = new Date(lastDay + "T12:00:00").getTime();
    const daysSince = Math.round((t0 - t1) / (24 * 60 * 60 * 1000));
    if (daysSince >= staleDays) {
      out.push({
        goalId: g.id,
        title: g.title,
        kind: "inactive",
        nudge: `No task movement in at least ${staleDays} days.`,
        nextStep: "Schedule a short task this week or adjust the goal dates.",
      });
    }
  }

  return out;
}
