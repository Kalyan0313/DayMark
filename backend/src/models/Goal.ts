import mongoose, { Schema } from "mongoose";

export type GoalStatus = "active" | "archived";

export interface IGoal {
  title: string;
  description?: string;
  status: GoalStatus;
  startDate?: Date;
  targetDate?: Date;
  userId: mongoose.Types.ObjectId;
}

const goalSchema = new Schema<IGoal>(
  {
    title: { type: String, required: true, trim: true, maxlength: 500 },
    description: { type: String, maxlength: 10000 },
    status: {
      type: String,
      enum: ["active", "archived"] as const,
      default: "active",
      index: true,
    },
    startDate: { type: Date },
    targetDate: { type: Date },
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
  },
  { timestamps: true }
);

goalSchema.index({ userId: 1, status: 1 });

export const Goal = mongoose.model<IGoal>("Goal", goalSchema);
