import type { Request, Response } from "express";
import { asyncHandler } from "../../middleware/asyncHandler";
import { HttpError } from "../../middleware/errorHandler";
import { isDateOnlyString } from "../../utils/dateOnly";
import { AnalyticsService } from "./analytics.service";

export class AnalyticsController {
  constructor(private readonly service = new AnalyticsService()) {}

  summary = asyncHandler(async (req: Request, res: Response) => {
    const from = req.query.from;
    const to = req.query.to;
    const goalId = req.query.goalId;

    if (typeof from !== "string" || typeof to !== "string") {
      throw new HttpError(400, "Query from and to (YYYY-MM-DD) are required");
    }
    if (!isDateOnlyString(from) || !isDateOnlyString(to)) {
      throw new HttpError(400, "from and to must be YYYY-MM-DD");
    }

    const goalIdStr =
      typeof goalId === "string" && goalId.trim() ? goalId.trim() : undefined;

    const summary = await this.service.getSummary(
      req.userObjectId!,
      from,
      to,
      goalIdStr
    );
    res.json({ summary });
  });
}
