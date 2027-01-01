import type { NextFunction, Request, Response } from "express";
import { exceptions } from "../shared/exceptions";
import { passport } from "../shared/passport";

export function accessTokenGuard(request: Request, response: Response, next: NextFunction) {
  return passport.authenticate(
    "jwt",
    {
      session: false,
    },
    (error: unknown, user?: Express.User | false) => {
      if (error) {
        return next(error);
      }

      if (!user) {
        return next(new exceptions.UnauthorizedException("Unauthorized"));
      }

      request.user = user;

      return next();
    },
  )(request, response, next);
}
