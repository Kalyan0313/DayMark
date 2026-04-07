import type { Types } from "mongoose";
import { DayReview, type IDayReview } from "../../models/DayReview";

export type DayReviewDoc = IDayReview & {
  _id: Types.ObjectId;
  createdAt?: Date;
  updatedAt?: Date;
};

export class ReviewRepository {
  async findByUserAndDate(
    userId: Types.ObjectId,
    date: string
  ): Promise<DayReviewDoc | null> {
    return DayReview.findOne({ userId, date }).lean<DayReviewDoc | null>().exec();
  }

  async upsert(
    userId: Types.ObjectId,
    date: string,
    data: {
      completedTaskIds: Types.ObjectId[];
      wastedTimeMinutes?: number | null;
      reflection?: string | null;
      mood?: number | null;
    }
  ): Promise<DayReviewDoc> {
    const doc = await DayReview.findOneAndUpdate(
      { userId, date },
      {
        $set: {
          completedTaskIds: data.completedTaskIds,
          wastedTimeMinutes: data.wastedTimeMinutes,
          reflection: data.reflection,
          mood: data.mood,
        },
        $setOnInsert: { userId, date },
      },
      { upsert: true, new: true, runValidators: true }
    )
      .lean<DayReviewDoc>()
      .exec();
    if (!doc) {
      throw new Error("Upsert failed");
    }
    return doc;
  }
}
