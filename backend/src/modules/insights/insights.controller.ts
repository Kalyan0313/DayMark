import type { Request, Response } from "express";
import { asyncHandler } from "../../middleware/asyncHandler";
import { InsightsService } from "./insights.service";

export class InsightsController {
  constructor(private readonly service = new InsightsService()) {}

  workspace = asyncHandler(async (req: Request, res: Response) => {
    const insights = await this.service.getWorkspaceInsights(req.userObjectId!);
    res.json(insights);
  });
}
