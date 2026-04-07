import { Router } from "express";
import { authenticate } from "../../middleware/authenticate";
import { validateBody } from "../../middleware/validateBody";
import { TaskController } from "./task.controller";
import { createTaskSchema, updateTaskSchema } from "./task.validation";

const router = Router();
const c = new TaskController();

router.use(authenticate);

router.get("/", c.list);
router.post("/", validateBody(createTaskSchema), c.create);
router.patch("/:id", validateBody(updateTaskSchema), c.update);
router.delete("/:id", c.remove);

export default router;
