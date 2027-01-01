import type { NextFunction, Request, Response } from "express";
import { exceptions } from "../shared/exceptions";

export function prgMiddleware(request: Request, response: Response, next: NextFunction) {
  request.prg = {
    error: (options) => {
      const exception =
        options.error instanceof exceptions.Exception
          ? options.error
          : new exceptions.ServerErrorException("Server Error", {
              cause: options.error,
            });

      const message = options.message[exception.code];
      if (message) {
        request.session.to = options.to;
        request.flash(exception.type, message, {
          body: request.body,
          code: exception.code,
          errors: exception.errors,
          parameters: request.parameters,
        });
      }

      return next(exception);
    },
    success: (options) => {
      request.flash("SUCCESS", options.message);

      return response.redirect(303, options.to);
    },
  };

  return next();
}
