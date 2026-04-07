import { Types } from "mongoose";
import { HttpError } from "../../middleware/errorHandler";
import { isDateOnlyString } from "../../utils/dateOnly";
import { TaskRepository } from "../tasks/task.repository";
import { ReviewRepository, type DayReviewDoc } from "./review.repository";
import type { UpsertDayReviewBody } from "./review.validation";

export type DayReviewDto = {
  id: string;
  date: string;
  completedTaskIds: string[];
  wastedTimeMinutes?: number;
  reflection?: string;
  mood?: number;
  createdAt: string;
  updatedAt: string;
};

function toDto(doc: DayReviewDoc): DayReviewDto {
  return {
    id: doc._id.toString(),
    date: doc.date,
    completedTaskIds: (doc.completedTaskIds ?? []).map((id) =>
      (id as Types.ObjectId).toString()
    ),
    wastedTimeMinutes: doc.wastedTimeMinutes,
    reflection: doc.reflection,
    mood: doc.mood,
    createdAt: doc.createdAt?.toISOString() ?? "",
    updatedAt: doc.updatedAt?.toISOString() ?? "",
  };
}

export class ReviewService {
  constructor(
    private readonly repo = new ReviewRepository(),
    private readonly tasks = new TaskRepository()
  ) {}

  async getDayReview(
    userId: Types.ObjectId,
    date: string
  ): Promise<DayReviewDto | null> {
    const row = await this.repo.findByUserAndDate(userId, date);
    if (!row) return null;
    return toDto(row);
  }

  async upsertDayReview(
    userId: Types.ObjectId,
    body: UpsertDayReviewBody
  ): Promise<DayReviewDto> {
    if (!isDateOnlyString(body.date)) {
      throw new HttpError(400, "Invalid date");
    }

    const ids = body.completedTaskIds ?? [];
    for (const tid of ids) {
      const task = await this.tasks.findByIdForUser(new Types.ObjectId(tid), userId);
      if (!task || task.date !== body.date) {
        throw new HttpError(400, "Invalid task id for this day");
      }
    }

    const row = await this.repo.upsert(userId, body.date, {
      completedTaskIds: ids.map((id) => new Types.ObjectId(id)),
      wastedTimeMinutes:
        body.wastedTimeMinutes === undefined
          ? undefined
          : body.wastedTimeMinutes,
      reflection:
        body.reflection === undefined ? undefined : body.reflection,
      mood: body.mood === undefined ? undefined : body.mood,
    });
    return toDto(row);
  }
}
