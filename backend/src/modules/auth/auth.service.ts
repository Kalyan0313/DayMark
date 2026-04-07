import bcrypt from "bcryptjs";
import { Types } from "mongoose";
import { env } from "../../config/env";
import { HttpError } from "../../middleware/errorHandler";
import type { IUser } from "../../models/User";
import { AuthRepository } from "./auth.repository";
import { REFRESH_COOKIE_NAME } from "./auth.constants";
import type { LoginBody, RegisterBody } from "./auth.validation";
import { TokenService } from "./token.service";
import type { PatchUsersMeBody } from "../users/users.validation";

export interface PublicUser {
  id: string;
  email: string;
  name?: string;
  timezone?: string;
  weekStartsOn?: "monday" | "sunday";
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  user: PublicUser;
}

export class AuthService {
  constructor(private readonly repo = new AuthRepository()) {}

  async register(body: RegisterBody): Promise<AuthTokens> {
    const existing = await this.repo.findUserByEmail(body.email);
    if (existing) {
      throw new HttpError(409, "Email already registered", "EMAIL_IN_USE");
    }
    const passwordHash = await bcrypt.hash(body.password, 12);
    const user = await this.repo.createUser(body.email, passwordHash, body.name);
    return this.issueTokens(user);
  }

  async login(body: LoginBody): Promise<AuthTokens> {
    const user = await this.repo.findUserByEmail(body.email);
    if (!user) {
      throw new HttpError(401, "Invalid email or password");
    }
    const ok = await bcrypt.compare(body.password, user.passwordHash);
    if (!ok) {
      throw new HttpError(401, "Invalid email or password");
    }
    return this.issueTokens(user);
  }

  async refresh(refreshTokenFromCookie: string | undefined): Promise<AuthTokens> {
    if (!refreshTokenFromCookie) {
      throw new HttpError(401, "Missing refresh token");
    }
    const tokenHash = TokenService.hashRefreshToken(refreshTokenFromCookie);
    const record = await this.repo.findRefreshTokenByHash(tokenHash);
    if (!record || record.expiresAt.getTime() <= Date.now()) {
      throw new HttpError(401, "Invalid or expired refresh token");
    }
    await this.repo.deleteRefreshTokenById(record._id);
    const user = await this.repo.findUserById(record.userId);
    if (!user) {
      throw new HttpError(401, "User not found");
    }
    return this.issueTokens(user);
  }

  async logout(refreshTokenFromCookie: string | undefined): Promise<void> {
    if (!refreshTokenFromCookie) {
      return;
    }
    const tokenHash = TokenService.hashRefreshToken(refreshTokenFromCookie);
    await this.repo.deleteRefreshTokenByHash(tokenHash);
  }

  async getMe(userId: string): Promise<PublicUser> {
    if (!Types.ObjectId.isValid(userId)) {
      throw new HttpError(400, "Invalid user id");
    }
    const user = await this.repo.findUserById(new Types.ObjectId(userId));
    if (!user) {
      throw new HttpError(404, "User not found");
    }
    return this.toPublic(user);
  }

  async updateMe(userId: string, body: PatchUsersMeBody): Promise<PublicUser> {
    if (!Types.ObjectId.isValid(userId)) {
      throw new HttpError(400, "Invalid user id");
    }
    const id = new Types.ObjectId(userId);
    const patch: {
      name?: string | null;
      timezone?: string | null;
      weekStartsOn?: "monday" | "sunday" | null;
    } = {};
    if (body.name !== undefined) {
      patch.name = body.name === "" ? null : body.name;
    }
    if (body.timezone !== undefined) {
      patch.timezone = body.timezone;
    }
    if (body.weekStartsOn !== undefined) {
      patch.weekStartsOn = body.weekStartsOn;
    }
    await this.repo.updateUserById(id, patch);
    const user = await this.repo.findUserById(id);
    if (!user) {
      throw new HttpError(404, "User not found");
    }
    return this.toPublic(user);
  }

  private async issueTokens(user: IUser & { _id: Types.ObjectId }): Promise<AuthTokens> {
    const accessToken = TokenService.signAccessToken(user._id.toString());
    const refreshToken = TokenService.generateRefreshToken();
    const tokenHash = TokenService.hashRefreshToken(refreshToken);
    const expiresAt = new Date(
      Date.now() + env.REFRESH_TOKEN_DAYS * 24 * 60 * 60 * 1000
    );
    await this.repo.createRefreshToken(user._id, tokenHash, expiresAt);
    return {
      accessToken,
      refreshToken,
      user: this.toPublic(user),
    };
  }

  private toPublic(user: IUser & { _id: Types.ObjectId }): PublicUser {
    const out: PublicUser = {
      id: user._id.toString(),
      email: user.email,
    };
    if (user.name) {
      out.name = user.name;
    }
    if (user.timezone) {
      out.timezone = user.timezone;
    }
    if (user.weekStartsOn) {
      out.weekStartsOn = user.weekStartsOn;
    }
    return out;
  }

  static setRefreshCookie(res: import("express").Response, token: string): void {
    res.cookie(REFRESH_COOKIE_NAME, token, {
      httpOnly: true,
      secure: env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: env.REFRESH_TOKEN_DAYS * 24 * 60 * 60 * 1000,
    });
  }

  static clearRefreshCookie(res: import("express").Response): void {
    res.clearCookie(REFRESH_COOKIE_NAME, {
      httpOnly: true,
      secure: env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
    });
  }
}
