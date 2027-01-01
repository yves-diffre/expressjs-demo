import type { NextFunction, Request, Response } from "express";
import { doubleCsrf } from "../shared/doubleCsrf";
import { exceptions } from "../shared/exceptions";

export function doubleCsrfGuard(request: Request, response: Response, next: NextFunction) {
  return doubleCsrf.doubleCsrfProtection(request, response, (error) => {
    if (error) {
      return next(
        new exceptions.ForbiddenException("Forbidden", {
          cause: error,
        }),
      );
    }

    return next();
  });
}
