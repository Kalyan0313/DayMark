import type { Types } from "mongoose";
import { Goal, type IGoal } from "../../models/Goal";

export type GoalDoc = IGoal & {
  _id: Types.ObjectId;
  createdAt?: Date;
  updatedAt?: Date;
};

export class GoalRepository {
  async findByUser(userId: Types.ObjectId): Promise<GoalDoc[]> {
    return Goal.find({ userId })
      .sort({ updatedAt: -1 })
      .lean<GoalDoc[]>()
      .exec();
  }

  async findByIdForUser(
    id: Types.ObjectId,
    userId: Types.ObjectId
  ): Promise<GoalDoc | null> {
    return Goal.findOne({ _id: id, userId }).lean<GoalDoc | null>().exec();
  }

  async create(data: Partial<IGoal>): Promise<GoalDoc> {
    const doc = await Goal.create(data);
    return doc.toObject() as GoalDoc;
  }

  async updateByIdForUser(
    id: Types.ObjectId,
    userId: Types.ObjectId,
    patch: Partial<IGoal>
  ): Promise<GoalDoc | null> {
    return Goal.findOneAndUpdate(
      { _id: id, userId },
      { $set: patch },
      { new: true, runValidators: true }
    )
      .lean<GoalDoc | null>()
      .exec();
  }

  async deleteByIdForUser(id: Types.ObjectId, userId: Types.ObjectId): Promise<boolean> {
    const res = await Goal.deleteOne({ _id: id, userId });
    return res.deletedCount === 1;
  }
}
