import mongoose, { Schema } from "mongoose";

export type OutlineSource = "ai" | "manual";

export interface IOutlineSection {
  title: string;
  items: string[];
}

export interface IGoalOutline {
  userId: mongoose.Types.ObjectId;
  goalId: mongoose.Types.ObjectId;
  version: number;
  source: OutlineSource;
  sections: IOutlineSection[];
}

const sectionSchema = new Schema<IOutlineSection>(
  {
    title: { type: String, required: true, trim: true, maxlength: 300 },
    items: [{ type: String, trim: true, maxlength: 2000 }],
  },
  { _id: false }
);

const goalOutlineSchema = new Schema<IGoalOutline>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    goalId: {
      type: Schema.Types.ObjectId,
      ref: "Goal",
      required: true,
      unique: true,
      index: true,
    },
    version: { type: Number, required: true, min: 1 },
    source: {
      type: String,
      enum: ["ai", "manual"] as const,
      required: true,
    },
    sections: { type: [sectionSchema], default: [] },
  },
  { timestamps: true }
);

export const GoalOutline = mongoose.model<IGoalOutline>(
  "GoalOutline",
  goalOutlineSchema
);
