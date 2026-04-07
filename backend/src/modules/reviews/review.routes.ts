import { Router } from "express";
import { authenticate } from "../../middleware/authenticate";
import { validateBody } from "../../middleware/validateBody";
import { ReviewController } from "./review.controller";
import { upsertDayReviewSchema } from "./review.validation";

const router = Router();
const c = new ReviewController();

router.use(authenticate);

router.get("/day", c.getByDate);
router.post("/day", validateBody(upsertDayReviewSchema), c.upsert);

export default router;
