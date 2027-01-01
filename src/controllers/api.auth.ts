import type { NextFunction, Request, Response } from "express";
import { bodyGuard } from "../guards/body";
import { doubleCsrfGuard } from "../guards/doubleCsrf";
import { refreshTokenGuard } from "../guards/refreshToken";
import { SignInDto } from "../schemas/SignInDto";
import { SignUpDto } from "../schemas/SignUpDto";
import { authService } from "../services/auth";
import { passport } from "../shared/passport";
import { passportJwt } from "../shared/passportJwt";

const signUp = [
  bodyGuard(SignUpDto),
  async (request: Request, response: Response, _next: NextFunction) => {
    const dto = request.body as SignUpDto;
    const user = await authService.signUp(dto);
    const authToken = await passportJwt.issueAuthToken(user.id, request, response);
    return response.status(200).send(authToken);
  },
];

const signIn = [
  bodyGuard(SignInDto),
  passport.authenticate("local", {
    session: false,
  }),
  async (request: Request, response: Response, _next: NextFunction) => {
    const authenticatedUser = request.user as Express.User;
    const authToken = await passportJwt.issueAuthToken(authenticatedUser.id, request, response);
    return response.status(200).json(authToken);
  },
];

const signOut = [
  doubleCsrfGuard,
  refreshTokenGuard,
  async (request: Request, response: Response, _next: NextFunction) => {
    await passportJwt.revokeAuthToken(request, response);
    return response.status(204).send();
  },
];

const refresh = [
  doubleCsrfGuard,
  refreshTokenGuard,
  async (request: Request, response: Response, _next: NextFunction) => {
    const authToken = await passportJwt.refreshAuthToken(request, response);
    return response.status(200).send(authToken);
  },
];

export const apiAuthController = {
  signUp,
  signIn,
  signOut,
  refresh,
};
