import type { NextFunction, Request, Response } from "express";
import { doubleCsrf } from "../shared/doubleCsrf";

const getCsrfToken = [
  (request: Request, response: Response, _next: NextFunction) => {
    const csrfToken = {
      csrfToken: doubleCsrf.generateCsrfToken(request, response),
    };
    return response.status(200).json(csrfToken);
  },
];

export const apiCsrfTokenController = {
  getCsrfToken,
};
