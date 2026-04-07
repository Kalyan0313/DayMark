import { Router } from "express";
import { authenticate } from "../../middleware/authenticate";
import { validateBody } from "../../middleware/validateBody";
import { UsersController } from "./users.controller";
import { patchUsersMeSchema } from "./users.validation";

const router = Router();
const controller = new UsersController();

router.patch("/me", authenticate, validateBody(patchUsersMeSchema), controller.patchMe);

export default router;
