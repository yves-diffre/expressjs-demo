import type { NextFunction, Request, Response } from "express";
import { exceptions } from "../shared/exceptions";

export function sessionGuard(request: Request, _response: Response, next: NextFunction) {
  if (request.method === "GET") {
    request.session.from = request.originalUrl;
  }

  if (!request.isAuthenticated()) {
    return request.prg.error({
      error: new exceptions.UnauthorizedException("Unauthorized"),
      message: request.t("paths:auth_sign-in.get.errorMessage", {
        returnObjects: true,
      }),
      to: request.t("paths:auth_sign-in.url"),
    });
  }

  delete request.session.from;

  return next();
}
