import { Router } from "express";
import { authenticate } from "../../middleware/authenticate";
import { validateBody } from "../../middleware/validateBody";
import {
  authCredentialsLimiter,
  authLogoutLimiter,
  authRefreshLimiter,
} from "../../middleware/authRateLimiter";
import { AuthController } from "./auth.controller";
import { loginBodySchema, registerBodySchema } from "./auth.validation";

const router = Router();
const authController = new AuthController();

router.post(
  "/register",
  authCredentialsLimiter,
  validateBody(registerBodySchema),
  authController.register
);
router.post(
  "/login",
  authCredentialsLimiter,
  validateBody(loginBodySchema),
  authController.login
);
router.post("/refresh", authRefreshLimiter, authController.refresh);
router.post("/logout", authLogoutLimiter, authController.logout);
router.get("/me", authenticate, authController.me);

export default router;
