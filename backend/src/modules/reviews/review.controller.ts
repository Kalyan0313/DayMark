import type { Request, Response } from "express";
import { asyncHandler } from "../../middleware/asyncHandler";
import { HttpError } from "../../middleware/errorHandler";
import { isDateOnlyString } from "../../utils/dateOnly";
import { ReviewService } from "./review.service";

export class ReviewController {
  constructor(private readonly service = new ReviewService()) {}

  getByDate = asyncHandler(async (req: Request, res: Response) => {
    const raw = req.query.date;
    if (typeof raw !== "string" || !isDateOnlyString(raw)) {
      throw new HttpError(400, "Query ?date=YYYY-MM-DD is required");
    }
    const review = await this.service.getDayReview(req.userObjectId!, raw);
    res.json({ review });
  });

  upsert = asyncHandler(async (req: Request, res: Response) => {
    const review = await this.service.upsertDayReview(req.userObjectId!, req.body);
    res.status(200).json({ review });
  });
}
