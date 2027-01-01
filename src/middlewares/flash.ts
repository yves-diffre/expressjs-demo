import type { NextFunction, Request, Response } from "express";

export function flashMiddleware(request: Request, response: Response, next: NextFunction) {
  response.locals.flash = request.session.flash;
  delete request.session.flash;

  request.flash = (type, message, meta) => {
    request.session.flash = {
      message,
      type,
      ...meta,
    };
  };

  return next();
}
