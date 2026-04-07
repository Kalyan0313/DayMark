import { Types } from "mongoose";
import { HttpError } from "../../middleware/errorHandler";
import { GoalRepository } from "../goals/goal.repository";
import { TaskRepository, type TaskDoc } from "./task.repository";
import type { CreateTaskBody, UpdateTaskBody } from "./task.validation";

export type TaskDto = {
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

function toDto(doc: ITaskDoc): TaskDto {
  return {
    id: doc._id.toString(),
    date: doc.date,
    title: doc.title,
    status: doc.status,
    goalId: doc.goalId?.toString(),
    outlineItemId: doc.outlineItemId,
    estimatedMinutes: doc.estimatedMinutes,
    actualMinutes: doc.actualMinutes,
    createdAt: doc.createdAt?.toISOString() ?? "",
    updatedAt: doc.updatedAt?.toISOString() ?? "",
  };
}

type ITaskDoc = {
  _id: Types.ObjectId;
  date: string;
  title: string;
  status: string;
  goalId?: Types.ObjectId;
  outlineItemId?: string;
  estimatedMinutes?: number;
  actualMinutes?: number;
  createdAt?: Date;
  updatedAt?: Date;
};

function taskDocToInternal(r: TaskDoc): ITaskDoc {
  return {
    _id: r._id,
    date: r.date,
    title: r.title,
    status: r.status,
    goalId: r.goalId,
    outlineItemId: r.outlineItemId,
    estimatedMinutes: r.estimatedMinutes,
    actualMinutes: r.actualMinutes,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
  };
}

export class TaskService {
  constructor(
    private readonly repo = new TaskRepository(),
    private readonly goals = new GoalRepository()
  ) {}

  async listTasks(userId: Types.ObjectId, date: string): Promise<TaskDto[]> {
    const rows = await this.repo.findByUserAndDate(userId, date);
    return rows.map((r) => toDto(taskDocToInternal(r)));
  }

  async createTask(userId: Types.ObjectId, body: CreateTaskBody): Promise<TaskDto> {
    if (body.goalId) {
      const g = await this.goals.findByIdForUser(
        new Types.ObjectId(body.goalId),
        userId
      );
      if (!g) {
        throw new HttpError(400, "Goal not found");
      }
    }
    const row = await this.repo.create({
      userId,
      date: body.date,
      title: body.title,
      status: body.status ?? "pending",
      ...(body.goalId ? { goalId: new Types.ObjectId(body.goalId) } : {}),
      ...(body.outlineItemId ? { outlineItemId: body.outlineItemId } : {}),
      ...(body.estimatedMinutes !== undefined
        ? { estimatedMinutes: body.estimatedMinutes }
        : {}),
      ...(body.actualMinutes !== undefined
        ? { actualMinutes: body.actualMinutes }
        : {}),
    });
    return toDto(taskDocToInternal(row));
  }

  async updateTask(
    userId: Types.ObjectId,
    taskId: Types.ObjectId,
    body: UpdateTaskBody
  ): Promise<TaskDto> {
    if (body.goalId) {
      const g = await this.goals.findByIdForUser(
        new Types.ObjectId(body.goalId),
        userId
      );
      if (!g) {
        throw new HttpError(400, "Goal not found");
      }
    }
    const patch: Record<string, unknown> = {};
    if (body.title !== undefined) patch.title = body.title;
    if (body.status !== undefined) patch.status = body.status;
    if (body.date !== undefined) patch.date = body.date;
    if (body.goalId !== undefined) {
      patch.goalId =
        body.goalId === null ? undefined : new Types.ObjectId(body.goalId);
    }
    if (body.outlineItemId !== undefined) {
      patch.outlineItemId =
        body.outlineItemId === null ? undefined : body.outlineItemId;
    }
    if (body.estimatedMinutes !== undefined) {
      patch.estimatedMinutes =
        body.estimatedMinutes === null ? undefined : body.estimatedMinutes;
    }
    if (body.actualMinutes !== undefined) {
      patch.actualMinutes =
        body.actualMinutes === null ? undefined : body.actualMinutes;
    }
    const row = await this.repo.updateByIdForUser(
      taskId,
      userId,
      patch as Partial<import("../../models/Task").ITask>
    );
    if (!row) {
      throw new HttpError(404, "Task not found");
    }
    return toDto(taskDocToInternal(row));
  }

  async deleteTask(userId: Types.ObjectId, taskId: Types.ObjectId): Promise<void> {
    const ok = await this.repo.deleteByIdForUser(taskId, userId);
    if (!ok) {
      throw new HttpError(404, "Task not found");
    }
  }
}
