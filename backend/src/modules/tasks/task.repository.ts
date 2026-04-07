import type { Types } from "mongoose";
import { Task, type ITask } from "../../models/Task";

export type GoalTaskAggregateRow = {
  goalId: string;
  taskCount: number;
  lastActivityAt: string | null;
};

export type TaskDoc = ITask & {
  _id: Types.ObjectId;
  createdAt?: Date;
  updatedAt?: Date;
};

export class TaskRepository {
  async findByUserAndDate(
    userId: Types.ObjectId,
    date: string
  ): Promise<TaskDoc[]> {
    return Task.find({ userId, date }).sort({ createdAt: 1 }).lean<TaskDoc[]>().exec();
  }

  async findByIdForUser(
    id: Types.ObjectId,
    userId: Types.ObjectId
  ): Promise<TaskDoc | null> {
    return Task.findOne({ _id: id, userId }).lean<TaskDoc | null>().exec();
  }

  async create(data: Partial<ITask>): Promise<TaskDoc> {
    const doc = await Task.create(data);
    return doc.toObject() as TaskDoc;
  }

  async updateByIdForUser(
    id: Types.ObjectId,
    userId: Types.ObjectId,
    patch: Partial<ITask>
  ): Promise<TaskDoc | null> {
    return Task.findOneAndUpdate(
      { _id: id, userId },
      { $set: patch },
      { new: true, runValidators: true }
    )
      .lean<TaskDoc | null>()
      .exec();
  }

  async deleteByIdForUser(id: Types.ObjectId, userId: Types.ObjectId): Promise<boolean> {
    const res = await Task.deleteOne({ _id: id, userId });
    return res.deletedCount === 1;
  }

  /** Per-goal task counts and latest task activity (for stale-goal insights). */
  async aggregateGoalTaskStats(userId: Types.ObjectId): Promise<GoalTaskAggregateRow[]> {
    const rows = await Task.aggregate<{
      _id: Types.ObjectId;
      taskCount: number;
      lastActivityAt: Date | null;
    }>([
      { $match: { userId, goalId: { $exists: true, $ne: null } } },
      {
        $group: {
          _id: "$goalId",
          taskCount: { $sum: 1 },
          lastActivityAt: { $max: "$updatedAt" },
        },
      },
    ]).exec();
    return rows.map((r) => ({
      goalId: r._id.toString(),
      taskCount: r.taskCount,
      lastActivityAt: r.lastActivityAt ? r.lastActivityAt.toISOString() : null,
    }));
  }
}
