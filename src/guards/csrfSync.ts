import type { NextFunction, Request, Response } from "express";
import { csrfSync } from "../shared/csrfSync";
import { exceptions } from "../shared/exceptions";

export function csrfSyncGuard(request: Request, response: Response, next: NextFunction) {
  return csrfSync.csrfSynchronisedProtection(request, response, (error) => {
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
