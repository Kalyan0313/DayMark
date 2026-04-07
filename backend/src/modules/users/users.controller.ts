import type { Request, Response } from "express";
import { asyncHandler } from "../../middleware/asyncHandler";
import { AuthService } from "../auth/auth.service";

export class UsersController {
  constructor(private readonly authService = new AuthService()) {}

  patchMe = asyncHandler(async (req: Request, res: Response) => {
    const user = await this.authService.updateMe(req.userId!, req.body);
    res.status(200).json({ user });
  });
}
