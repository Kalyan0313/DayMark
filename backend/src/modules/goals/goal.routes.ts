import { Router } from "express";
import { aiRateLimiter } from "../../middleware/aiRateLimiter";
import { authenticate } from "../../middleware/authenticate";
import { validateBody } from "../../middleware/validateBody";
import { GoalController } from "./goal.controller";
import { OutlineController } from "./outline.controller";
import { createGoalSchema, updateGoalSchema } from "./goal.validation";
import { draftOutlineSchema, saveOutlineSchema } from "./outline.validation";

const router = Router();
const c = new GoalController();
const outline = new OutlineController();

router.use(authenticate);

router.get("/", c.list);
router.post("/", validateBody(createGoalSchema), c.create);

router.get("/:id/outline", outline.getByGoal);
router.post(
  "/:id/outline/draft",
  aiRateLimiter,
  validateBody(draftOutlineSchema),
  outline.draft
);
router.put("/:id/outline", validateBody(saveOutlineSchema), outline.save);

router.get("/:id", c.getById);
router.patch("/:id", validateBody(updateGoalSchema), c.update);
router.delete("/:id", c.remove);

export default router;
