import type { Request, Response } from "express";
import { asyncHandler } from "../../middleware/asyncHandler";
import { parseObjectId } from "../../utils/objectId";
import { GoalService } from "./goal.service";

export class GoalController {
  constructor(private readonly service = new GoalService()) {}

  list = asyncHandler(async (req: Request, res: Response) => {
    const goals = await this.service.listGoals(req.userObjectId!);
    res.json({ goals });
  });

  getById = asyncHandler(async (req: Request, res: Response) => {
    const id = parseObjectId(req.params.id, "goal id");
    const goal = await this.service.getGoal(req.userObjectId!, id);
    res.json({ goal });
  });

  create = asyncHandler(async (req: Request, res: Response) => {
    const goal = await this.service.createGoal(req.userObjectId!, req.body);
    res.status(201).json({ goal });
  });

  update = asyncHandler(async (req: Request, res: Response) => {
    const id = parseObjectId(req.params.id, "goal id");
    const goal = await this.service.updateGoal(req.userObjectId!, id, req.body);
    res.json({ goal });
  });

  remove = asyncHandler(async (req: Request, res: Response) => {
    const id = parseObjectId(req.params.id, "goal id");
    await this.service.deleteGoal(req.userObjectId!, id);
    res.status(204).send();
  });
}
