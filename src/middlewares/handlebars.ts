import type { NextFunction, Request, Response } from "express";
import { csrfSync } from "../shared/csrfSync";
import { env } from "../shared/env";

export function handlebarsMiddleware(request: Request, response: Response, next: NextFunction) {
  response.handlebars = (view, options) => {
    return response.render(view, {
      baseURL: `https://www.${env.app.domain}`,
      body: response.locals.flash?.body ?? request.body,
      bodyErrors: response.locals.flash?.errors?.reduce<Record<string, string>>((accumulator, error) => {
        /* istanbul ignore else */
        if (error.pointer) {
          const path = error.pointer.replace(/#\//g, "").replace(/\//g, ".");
          accumulator[path] = error.detail;
        }

        return accumulator;
      }, {}),
      csrfToken: csrfSync.generateToken(request),
      parameters: response.locals.flash?.parameters ?? request.parameters,
      parametersErrors: response.locals.flash?.errors?.reduce<Record<string, string>>((accumulator, error) => {
        /* istanbul ignore if */
        if (error.parameter) {
          const path = error.parameter;
          accumulator[path] = error.detail;
        }

        return accumulator;
      }, {}),
      search: request.session.search,
      url: request.originalUrl,
      user: request.user,
      ...options,
    });
  };

  return next();
}
