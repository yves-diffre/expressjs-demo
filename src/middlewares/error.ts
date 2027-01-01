import type { NextFunction, Request, Response } from "express";
import { exceptions } from "../shared/exceptions";
import { logger } from "../shared/logger";

export const errorMiddleware = [
  (_request: Request, _response: Response, next: NextFunction) => {
    return next(new exceptions.NotFoundException("Not Found"));
  },
  async (error: unknown, request: Request, response: Response, _next: NextFunction) => {
    await request.cleanUp?.();

    const exception =
      error instanceof exceptions.Exception
        ? error
        : new exceptions.ServerErrorException("Server Error", {
            cause: error,
          });

    logger.emit(exception.type, exception.message, {
      exception,
    });

    const to = request.session.to;
    if (to) {
      delete request.session.to;

      if (request.session.from) {
        return response.redirect(302, to);
      }

      return response.redirect(303, request.get("Referrer") ?? to);
    }

    const problem = {
      code: exception.code,
      errors: exception.errors,
      instance: request.originalUrl,
      status: exception.status,
      ...request.t(`problems:${exception.code}`, {
        returnObjects: true,
      }),
    };
    return response.status(problem.status).format({
      default: () => {
        return response.type("application/problem+json").json(problem);
      },
      html: () => {
        return response.handlebars("pages/error", problem);
      },
    });
  },
];
