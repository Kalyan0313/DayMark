import type { Types } from "mongoose";
import { GoalOutline, type IGoalOutline } from "../../models/GoalOutline";

export type GoalOutlineDoc = IGoalOutline & {
  _id: Types.ObjectId;
  createdAt?: Date;
  updatedAt?: Date;
};

export class OutlineRepository {
  async findByGoalForUser(
    goalId: Types.ObjectId,
    userId: Types.ObjectId
  ): Promise<GoalOutlineDoc | null> {
    return GoalOutline.findOne({ goalId, userId })
      .lean<GoalOutlineDoc | null>()
      .exec();
  }

  async upsertForGoal(
    goalId: Types.ObjectId,
    userId: Types.ObjectId,
    data: Pick<IGoalOutline, "sections" | "source"> & { version: number }
  ): Promise<GoalOutlineDoc> {
    const doc = await GoalOutline.findOneAndUpdate(
      { goalId, userId },
      {
        $set: {
          sections: data.sections,
          source: data.source,
          version: data.version,
        },
        $setOnInsert: { userId, goalId },
      },
      { upsert: true, new: true, runValidators: true }
    )
      .lean<GoalOutlineDoc>()
      .exec();
    if (!doc) {
      throw new Error("Outline upsert failed");
    }
    return doc;
  }
}
