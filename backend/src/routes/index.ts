import { Router } from "express";
import analyticsRoutes from "../modules/analytics/analytics.routes";
import authRoutes from "../modules/auth/auth.routes";
import goalRoutes from "../modules/goals/goal.routes";
import insightsRoutes from "../modules/insights/insights.routes";
import reviewRoutes from "../modules/reviews/review.routes";
import taskRoutes from "../modules/tasks/task.routes";
import usersRoutes from "../modules/users/users.routes";
import healthRoutes from "./health.routes";

const router = Router();

router.use("/health", healthRoutes);
router.use("/auth", authRoutes);
router.use("/goals", goalRoutes);
router.use("/tasks", taskRoutes);
router.use("/reviews", reviewRoutes);
router.use("/analytics", analyticsRoutes);
router.use("/insights", insightsRoutes);
router.use("/users", usersRoutes);

export default router;
