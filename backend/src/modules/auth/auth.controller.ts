import type { Request, Response } from "express";
import { asyncHandler } from "../../middleware/asyncHandler";
import { AuthService } from "./auth.service";
import { REFRESH_COOKIE_NAME } from "./auth.constants";

export class AuthController {
  constructor(private readonly service = new AuthService()) {}

  register = asyncHandler(async (req: Request, res: Response) => {
    const tokens = await this.service.register(req.body);
    AuthService.setRefreshCookie(res, tokens.refreshToken);
    res.status(201).json({ accessToken: tokens.accessToken, user: tokens.user });
  });

  login = asyncHandler(async (req: Request, res: Response) => {
    const tokens = await this.service.login(req.body);
    AuthService.setRefreshCookie(res, tokens.refreshToken);
    res.status(200).json({ accessToken: tokens.accessToken, user: tokens.user });
  });

  refresh = asyncHandler(async (req: Request, res: Response) => {
    const raw = req.cookies?.[REFRESH_COOKIE_NAME] as string | undefined;
    const tokens = await this.service.refresh(raw);
    AuthService.setRefreshCookie(res, tokens.refreshToken);
    res.status(200).json({ accessToken: tokens.accessToken, user: tokens.user });
  });

  logout = asyncHandler(async (req: Request, res: Response) => {
    const raw = req.cookies?.[REFRESH_COOKIE_NAME] as string | undefined;
    await this.service.logout(raw);
    AuthService.clearRefreshCookie(res);
    res.status(204).send();
  });

  me = asyncHandler(async (req: Request, res: Response) => {
    const user = await this.service.getMe(req.userId!);
    res.status(200).json({ user });
  });
}
