import type { NextFunction, Request, Response } from "express";
import { csrfSync } from "../shared/csrfSync";

const getCsrfToken = [
  (request: Request, response: Response, _next: NextFunction) => {
    const csrfToken = {
      csrfToken: csrfSync.generateToken(request),
    };
    return response.status(200).json(csrfToken);
  },
];

export const uiCsrfTokenController = {
  getCsrfToken,
};
