import type { NextFunction, Request, Response } from "express";
import type { User } from "../schemas/User";
import { usersService } from "../services/users";

const getUser = [
  async (request: Request, response: Response, _next: NextFunction) => {
    const authenticatedUser = request.user as User;
    const user = await usersService.getUser(authenticatedUser.id);
    return response.status(200).json(user);
  },
];

export const apiUserController = {
  getUser,
};
