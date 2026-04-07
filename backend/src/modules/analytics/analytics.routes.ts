import { Router } from "express";
import { authenticate } from "../../middleware/authenticate";
import { AnalyticsController } from "./analytics.controller";

const router = Router();
const c = new AnalyticsController();

router.use(authenticate);

router.get("/summary", c.summary);

export default router;
