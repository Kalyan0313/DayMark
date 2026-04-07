import type { Types } from "mongoose";
import { TaskRepository } from "../tasks/task.repository";

export class InsightsService {
  constructor(private readonly tasks = new TaskRepository()) {}

  async getWorkspaceInsights(userId: Types.ObjectId) {
    const goalStats = await this.tasks.aggregateGoalTaskStats(userId);
    return { goalStats };
  }
}
