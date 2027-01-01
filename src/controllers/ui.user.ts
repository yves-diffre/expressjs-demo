import type { NextFunction, Request, Response } from "express";
import type { User } from "../schemas/User";
import { usersService } from "../services/users";

const renderUserHomePage = [
  async (request: Request, response: Response, _next: NextFunction) => {
    const authenticatedUser = request.user as User;
    const user = await usersService.getUser(authenticatedUser.id);
    return response.status(200).handlebars("pages/user", {
      user,
    });
  },
];

export const uiUserController = {
  renderUserHomePage,
};
