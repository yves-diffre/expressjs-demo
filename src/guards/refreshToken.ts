import type { NextFunction, Request, Response } from "express";
import { env } from "../shared/env";
import { exceptions } from "../shared/exceptions";

export function refreshTokenGuard(request: Request, _response: Response, next: NextFunction) {
  if (!request.cookies[env.security.refreshToken.name]) {
    return next(new exceptions.UnauthorizedException("Unauthorized"));
  }

  return next();
}
