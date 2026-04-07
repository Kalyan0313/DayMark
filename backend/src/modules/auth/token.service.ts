import crypto from "crypto";
import jwt, { type SignOptions } from "jsonwebtoken";
import { env } from "../../config/env";

export interface AccessTokenPayload {
  sub: string;
}

export class TokenService {
  static signAccessToken(userId: string): string {
    const payload: AccessTokenPayload = { sub: userId };
    const options: SignOptions = {
      expiresIn: env.JWT_ACCESS_EXPIRES_IN as SignOptions["expiresIn"],
    };
    return jwt.sign(payload, env.JWT_ACCESS_SECRET, options);
  }

  static verifyAccessToken(token: string): AccessTokenPayload {
    const decoded = jwt.verify(token, env.JWT_ACCESS_SECRET);
    if (
      typeof decoded === "string" ||
      decoded === null ||
      typeof decoded !== "object" ||
      !("sub" in decoded)
    ) {
      throw new Error("Invalid token");
    }
    const sub = (decoded as jwt.JwtPayload).sub;
    if (!sub) {
      throw new Error("Invalid token");
    }
    return { sub: String(sub) };
  }

  static generateRefreshToken(): string {
    return crypto.randomBytes(32).toString("hex");
  }

  static hashRefreshToken(token: string): string {
    return crypto.createHash("sha256").update(token).digest("hex");
  }
}
