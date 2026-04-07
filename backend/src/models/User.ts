import mongoose, { Schema } from "mongoose";

export interface IUser {
  email: string;
  passwordHash: string;
  name?: string;
  /** IANA timezone (e.g. America/New_York); unset = client/browser default */
  timezone?: string;
  weekStartsOn?: "monday" | "sunday";
}

const userSchema = new Schema<IUser>(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    passwordHash: { type: String, required: true },
    name: { type: String },
    timezone: { type: String },
    weekStartsOn: { type: String, enum: ["monday", "sunday"] },
  },
  { timestamps: true }
);

export const User = mongoose.model<IUser>("User", userSchema);
