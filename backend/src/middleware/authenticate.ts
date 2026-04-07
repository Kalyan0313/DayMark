import type { NextFunction, Request, Response } from "express";
import { Types } from "mongoose";
import { HttpError } from "./errorHandler";
import { TokenService } from "../modules/auth/token.service";

export function authenticate(
  req: Request,
  _res: Response,
  next: NextFunction
): void {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    next(new HttpError(401, "Unauthorized", "UNAUTHORIZED"));
    return;
  }

  const token = header.slice(7).trim();
  if (!token) {
    next(new HttpError(401, "Unauthorized", "UNAUTHORIZED"));
    return;
  }

  try {
    const payload = TokenService.verifyAccessToken(token);
    const id = payload.sub;
    if (!id || !Types.ObjectId.isValid(id)) {
      next(new HttpError(401, "Unauthorized", "UNAUTHORIZED"));
      return;
    }
    req.userId = id;
    req.userObjectId = new Types.ObjectId(id);
    next();
  } catch {
    next(new HttpError(401, "Unauthorized", "UNAUTHORIZED"));
  }
}
