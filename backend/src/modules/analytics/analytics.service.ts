import { Types } from "mongoose";
import { HttpError } from "../../middleware/errorHandler";
import { DayReview } from "../../models/DayReview";
import { Task } from "../../models/Task";
import { eachDateInRange } from "../../utils/dateRange";
import { isDateOnlyString } from "../../utils/dateOnly";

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

const MAX_RANGE_DAYS = 400;

export class AnalyticsService {
  async getSummary(
    userId: Types.ObjectId,
    from: string,
    to: string,
    goalIdFilter?: string
  ): Promise<AnalyticsSummary> {
    if (!isDateOnlyString(from) || !isDateOnlyString(to)) {
      throw new HttpError(400, "from and to must be YYYY-MM-DD");
    }
    if (from > to) {
      throw new HttpError(400, "from must be on or before to");
    }

    const days = eachDateInRange(from, to);
    if (days.length > MAX_RANGE_DAYS) {
      throw new HttpError(400, `Range too large (max ${MAX_RANGE_DAYS} days)`);
    }

    let goalObjectId: Types.ObjectId | undefined;
    if (goalIdFilter) {
      if (!Types.ObjectId.isValid(goalIdFilter)) {
        throw new HttpError(400, "Invalid goalId");
      }
      goalObjectId = new Types.ObjectId(goalIdFilter);
    }

    const taskQuery: Record<string, unknown> = {
      userId,
      date: { $gte: from, $lte: to },
    };
    if (goalObjectId) {
      taskQuery.goalId = goalObjectId;
    }

    const [tasks, reviews] = await Promise.all([
      Task.find(taskQuery).lean().exec(),
      DayReview.find({
        userId,
        date: { $gte: from, $lte: to },
      })
        .lean()
        .exec(),
    ]);

    const tasksByDate = new Map<string, typeof tasks>();
    for (const t of tasks) {
      const list = tasksByDate.get(t.date) ?? [];
      list.push(t);
      tasksByDate.set(t.date, list);
    }

    const reviewByDate = new Map(
      reviews.map((r) => [r.date, r] as const)
    );

    const series: DailyPoint[] = days.map((d) => {
      const dayTasks = tasksByDate.get(d) ?? [];
      const total = dayTasks.length;
      const done = dayTasks.filter((t) => t.status === "done").length;
      const doneWithGoal = dayTasks.filter(
        (t) => t.status === "done" && t.goalId
      ).length;
      const rev = reviewByDate.get(d);
      const wasted =
        rev?.wastedTimeMinutes === undefined || rev?.wastedTimeMinutes === null
          ? null
          : rev.wastedTimeMinutes;

      return {
        date: d,
        tasksTotal: total,
        tasksDone: done,
        tasksDoneWithGoal: doneWithGoal,
        wastedMinutes: wasted,
      };
    });

    return {
      from,
      to,
      goalId: goalObjectId ? goalObjectId.toString() : null,
      series,
    };
  }
}
