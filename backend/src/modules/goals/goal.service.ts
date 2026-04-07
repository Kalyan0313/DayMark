import type { Types } from "mongoose";
import { HttpError } from "../../middleware/errorHandler";
import { parseDateOnlyUtc } from "../../utils/dateOnly";
import { GoalRepository } from "./goal.repository";
import type { CreateGoalBody, UpdateGoalBody } from "./goal.validation";

export type GoalDto = {
  id: string;
  title: string;
  description?: string;
  status: string;
  startDate?: string;
  targetDate?: string;
  createdAt: string;
  updatedAt: string;
};

function toDto(doc: {
  _id: Types.ObjectId;
  title: string;
  description?: string;
  status: string;
  startDate?: Date;
  targetDate?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}): GoalDto {
  return {
    id: doc._id.toString(),
    title: doc.title,
    description: doc.description,
    status: doc.status,
    startDate: doc.startDate?.toISOString().slice(0, 10),
    targetDate: doc.targetDate?.toISOString().slice(0, 10),
    createdAt: doc.createdAt?.toISOString() ?? "",
    updatedAt: doc.updatedAt?.toISOString() ?? "",
  };
}

export class GoalService {
  constructor(private readonly repo = new GoalRepository()) {}

  async listGoals(userId: Types.ObjectId): Promise<GoalDto[]> {
    const rows = await this.repo.findByUser(userId);
    return rows.map((r) =>
      toDto({
        _id: r._id,
        title: r.title,
        description: r.description,
        status: r.status,
        startDate: r.startDate,
        targetDate: r.targetDate,
        createdAt: r.createdAt,
        updatedAt: r.updatedAt,
      })
    );
  }

  async getGoal(userId: Types.ObjectId, goalId: Types.ObjectId): Promise<GoalDto> {
    const row = await this.repo.findByIdForUser(goalId, userId);
    if (!row) {
      throw new HttpError(404, "Goal not found");
    }
    return toDto({
      _id: row._id,
      title: row.title,
      description: row.description,
      status: row.status,
      startDate: row.startDate,
      targetDate: row.targetDate,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    });
  }

  async createGoal(userId: Types.ObjectId, body: CreateGoalBody): Promise<GoalDto> {
    const row = await this.repo.create({
      title: body.title,
      description: body.description,
      status: body.status ?? "active",
      userId,
      ...(body.startDate ? { startDate: parseDateOnlyUtc(body.startDate) } : {}),
      ...(body.targetDate ? { targetDate: parseDateOnlyUtc(body.targetDate) } : {}),
    });
    return this.getGoal(userId, row._id);
  }

  async updateGoal(
    userId: Types.ObjectId,
    goalId: Types.ObjectId,
    body: UpdateGoalBody
  ): Promise<GoalDto> {
    const patch: Record<string, unknown> = {};
    if (body.title !== undefined) patch.title = body.title;
    if (body.description !== undefined) {
      patch.description = body.description === null ? undefined : body.description;
    }
    if (body.status !== undefined) patch.status = body.status;
    if (body.startDate !== undefined) {
      patch.startDate =
        body.startDate === null ? undefined : parseDateOnlyUtc(body.startDate);
    }
    if (body.targetDate !== undefined) {
      patch.targetDate =
        body.targetDate === null ? undefined : parseDateOnlyUtc(body.targetDate);
    }
    const row = await this.repo.updateByIdForUser(goalId, userId, patch as Partial<import("../../models/Goal").IGoal>);
    if (!row) {
      throw new HttpError(404, "Goal not found");
    }
    return toDto({
      _id: row._id,
      title: row.title,
      description: row.description,
      status: row.status,
      startDate: row.startDate,
      targetDate: row.targetDate,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    });
  }

  async deleteGoal(userId: Types.ObjectId, goalId: Types.ObjectId): Promise<void> {
    const ok = await this.repo.deleteByIdForUser(goalId, userId);
    if (!ok) {
      throw new HttpError(404, "Goal not found");
    }
  }
}
