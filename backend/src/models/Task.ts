import mongoose, { Schema } from "mongoose";

export type TaskStatus = "pending" | "done" | "skipped" | "partial";

export interface ITask {
  userId: mongoose.Types.ObjectId;
  /** Calendar date YYYY-MM-DD */
  date: string;
  title: string;
  status: TaskStatus;
  goalId?: mongoose.Types.ObjectId;
  outlineItemId?: string;
  estimatedMinutes?: number;
  actualMinutes?: number;
}

const taskSchema = new Schema<ITask>(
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
      index: true,
    },
    title: { type: String, required: true, trim: true, maxlength: 500 },
    status: {
      type: String,
      enum: ["pending", "done", "skipped", "partial"] as const,
      default: "pending",
    },
    goalId: { type: Schema.Types.ObjectId, ref: "Goal", index: true },
    outlineItemId: { type: String, maxlength: 200 },
    estimatedMinutes: { type: Number, min: 0, max: 24 * 60 },
    actualMinutes: { type: Number, min: 0, max: 24 * 60 },
  },
  { timestamps: true }
);

taskSchema.index({ userId: 1, date: 1 });

export const Task = mongoose.model<ITask>("Task", taskSchema);
