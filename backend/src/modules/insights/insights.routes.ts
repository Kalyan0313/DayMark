import { Router } from "express";
import { authenticate } from "../../middleware/authenticate";
import { InsightsController } from "./insights.controller";

const router = Router();
const c = new InsightsController();

router.use(authenticate);

router.get("/workspace", c.workspace);

export default router;
