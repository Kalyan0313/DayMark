import type { Types } from "mongoose";
import type { UpdateQuery } from "mongoose";
import { RefreshToken } from "../../models/RefreshToken";
import { User, type IUser } from "../../models/User";

export class AuthRepository {
  async findUserByEmail(email: string): Promise<IUser & { _id: Types.ObjectId } | null> {
    const doc = await User.findOne({ email: email.toLowerCase().trim() });
    return doc as (IUser & { _id: Types.ObjectId }) | null;
  }

  async findUserById(id: Types.ObjectId): Promise<IUser & { _id: Types.ObjectId } | null> {
    const doc = await User.findById(id);
    return doc as (IUser & { _id: Types.ObjectId }) | null;
  }

  async createUser(
    email: string,
    passwordHash: string,
    name?: string
  ): Promise<IUser & { _id: Types.ObjectId }> {
    const doc = await User.create({
      email: email.toLowerCase().trim(),
      passwordHash,
      name,
      timezone: "Asia/Kolkata",
    });
    return doc as IUser & { _id: Types.ObjectId };
  }

  async updateUserById(
    id: Types.ObjectId,
    patch: {
      name?: string | null;
      timezone?: string | null;
      weekStartsOn?: "monday" | "sunday" | null;
    }
  ): Promise<void> {
    const $set: Record<string, unknown> = {};
    const $unset: Record<string, 1> = {};
    if (patch.name !== undefined) {
      if (patch.name === null || patch.name === "") {
        $unset.name = 1;
      } else {
        $set.name = patch.name;
      }
    }
    if (patch.timezone !== undefined) {
      if (patch.timezone === null) {
        $unset.timezone = 1;
      } else {
        $set.timezone = patch.timezone;
      }
    }
    if (patch.weekStartsOn !== undefined) {
      if (patch.weekStartsOn === null) {
        $unset.weekStartsOn = 1;
      } else {
        $set.weekStartsOn = patch.weekStartsOn;
      }
    }
    const op: UpdateQuery<IUser> = {};
    if (Object.keys($set).length) op.$set = $set;
    if (Object.keys($unset).length) op.$unset = $unset;
    if (!Object.keys(op).length) return;
    await User.updateOne({ _id: id }, op);
  }

  async createRefreshToken(
    userId: Types.ObjectId,
    tokenHash: string,
    expiresAt: Date
  ): Promise<void> {
    await RefreshToken.create({ userId, tokenHash, expiresAt });
  }

  async findRefreshTokenByHash(
    tokenHash: string
  ): Promise<{ _id: Types.ObjectId; userId: Types.ObjectId; expiresAt: Date } | null> {
    const doc = await RefreshToken.findOne({ tokenHash });
    if (!doc) return null;
    return {
      _id: doc._id as Types.ObjectId,
      userId: doc.userId as Types.ObjectId,
      expiresAt: doc.expiresAt,
    };
  }

  async deleteRefreshTokenById(id: Types.ObjectId): Promise<void> {
    await RefreshToken.deleteOne({ _id: id });
  }

  async deleteRefreshTokenByHash(tokenHash: string): Promise<void> {
    await RefreshToken.deleteOne({ tokenHash });
  }
}
