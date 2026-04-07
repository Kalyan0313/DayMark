import { Types } from "mongoose";
import { HttpError } from "../middleware/errorHandler";

export function parseObjectId(id: string, label = "id"): Types.ObjectId {
  if (!Types.ObjectId.isValid(id)) {
    throw new HttpError(400, `Invalid ${label}`);
  }
  return new Types.ObjectId(id);
}
