import type { Request, Response } from "express";
import { asyncHandler } from "../../middleware/asyncHandler";
import { HttpError } from "../../middleware/errorHandler";
import { isDateOnlyString } from "../../utils/dateOnly";
import { parseObjectId } from "../../utils/objectId";
import { TaskService } from "./task.service";

export class TaskController {
  constructor(private readonly service = new TaskService()) {}

  list = asyncHandler(async (req: Request, res: Response) => {
    const raw = req.query.date;
    if (typeof raw !== "string" || !isDateOnlyString(raw)) {
      throw new HttpError(400, "Query ?date=YYYY-MM-DD is required");
    }
    const tasks = await this.service.listTasks(req.userObjectId!, raw);
    res.json({ tasks });
  });

  create = asyncHandler(async (req: Request, res: Response) => {
    const task = await this.service.createTask(req.userObjectId!, req.body);
    res.status(201).json({ task });
  });

  update = asyncHandler(async (req: Request, res: Response) => {
    const id = parseObjectId(req.params.id, "task id");
    const task = await this.service.updateTask(req.userObjectId!, id, req.body);
    res.json({ task });
  });

  remove = asyncHandler(async (req: Request, res: Response) => {
    const id = parseObjectId(req.params.id, "task id");
    await this.service.deleteTask(req.userObjectId!, id);
    res.status(204).send();
  });
}
