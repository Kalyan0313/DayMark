import type { Request, Response } from "express";
import { asyncHandler } from "../../middleware/asyncHandler";
import { parseObjectId } from "../../utils/objectId";
import { OutlineService } from "./outline.service";

export class OutlineController {
  constructor(private readonly service = new OutlineService()) {}

  getByGoal = asyncHandler(async (req: Request, res: Response) => {
    const goalId = parseObjectId(req.params.id, "goal id");
    const outline = await this.service.getOutline(req.userObjectId!, goalId);
    res.json({ outline });
  });

  draft = asyncHandler(async (req: Request, res: Response) => {
    const goalId = parseObjectId(req.params.id, "goal id");
    const draft = await this.service.draftOutline(
      req.userObjectId!,
      goalId,
      req.body
    );
    res.status(200).json({ draft });
  });

  save = asyncHandler(async (req: Request, res: Response) => {
    const goalId = parseObjectId(req.params.id, "goal id");
    const outline = await this.service.saveOutline(
      req.userObjectId!,
      goalId,
      req.body
    );
    res.status(200).json({ outline });
  });
}
