import type { NextFunction, Request, Response } from "express";

const renderHomePage = [
  (_request: Request, response: Response, _next: NextFunction) => {
    return response.status(200).handlebars("pages/_");
  },
];

export const uiHomeController = {
  renderHomePage,
};
