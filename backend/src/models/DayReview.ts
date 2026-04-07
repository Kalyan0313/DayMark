import mongoose, { Schema } from "mongoose";

export interface IDayReview {
  userId: mongoose.Types.ObjectId;
  /** Calendar day YYYY-MM-DD */
  date: string;
  completedTaskIds: mongoose.Types.ObjectId[];
  wastedTimeMinutes?: number;
  reflection?: string;
  mood?: number;
}

const dayReviewSchema = new Schema<IDayReview>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    date: {
      type: String,
      required: true,
      match: /^\d{4}-\d{2}-\d{2}$/,
    },
    completedTaskIds: [
      { type: Schema.Types.ObjectId, ref: "Task" },
    ],
    wastedTimeMinutes: { type: Number, min: 0, max: 24 * 60 },
    reflection: { type: String, maxlength: 10000 },
    mood: { type: Number, min: 1, max: 5 },
  },
  { timestamps: true }
);

dayReviewSchema.index({ userId: 1, date: 1 }, { unique: true });

export const DayReview = mongoose.model<IDayReview>("DayReview", dayReviewSchema);
