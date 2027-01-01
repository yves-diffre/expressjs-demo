import type { NextFunction, Request, Response } from "express";
import { bodyGuard } from "../guards/body";
import { csrfSyncGuard } from "../guards/csrfSync";
import { SignInDto } from "../schemas/SignInDto";
import { SignUpDto } from "../schemas/SignUpDto";
import { authService } from "../services/auth";
import { passport } from "../shared/passport";
import { passportLocal } from "../shared/passportLocal";

const renderSignUpPage = [
  (request: Request, response: Response, _next: NextFunction) => {
    if (request.isAuthenticated()) {
      return response.redirect(302, request.t("paths:user.url"));
    }

    if (response.locals.flash?.code === "422-01") {
      response.locals.flash.errors = [
        {
          detail: request.t("schemas:User.passwordConfirmation.errorMessage"),
          pointer: "#/passwordConfirmation",
        },
      ];
    }

    return response.status(200).handlebars("pages/auth_sign-up", {
      schema: SignUpDto,
    });
  },
];

const signUp = [
  csrfSyncGuard,
  bodyGuard(SignUpDto),
  async (request: Request, _response: Response, _next: NextFunction) => {
    const dto = request.body as SignUpDto;
    const user = await authService.signUp(dto);
    const authenticatedUser = await passportLocal.logIn(user, request);
    return request.prg.success({
      message: request.t("paths:auth_sign-up.post.successMessage"),
      to: authenticatedUser ? request.t("paths:user.url") : request.t("paths:auth_sign-in.url"),
    });
  },
  (error: unknown, request: Request, _response: Response, _next: NextFunction) => {
    return request.prg.error({
      error,
      message: request.t("paths:auth_sign-up.post.errorMessage", {
        returnObjects: true,
      }),
      to: request.t("paths:auth_sign-up.url"),
    });
  },
];

const renderSignInPage = [
  (request: Request, response: Response, _next: NextFunction) => {
    if (request.isAuthenticated()) {
      return response.redirect(302, request.t("paths:user.url"));
    }

    return response.status(200).handlebars("pages/auth_sign-in", {
      schema: SignInDto,
    });
  },
];

const signIn = [
  csrfSyncGuard,
  bodyGuard(SignInDto),
  passport.authenticate("local", {
    keepSessionInfo: true,
    session: true,
  }),
  async (request: Request, _response: Response, _next: NextFunction) => {
    return request.prg.success({
      message: request.t("paths:auth_sign-in.post.successMessage"),
      to: request.session.from ?? request.t("paths:user.url"),
    });
  },
  (error: unknown, request: Request, _response: Response, _next: NextFunction) => {
    return request.prg.error({
      error,
      message: request.t("paths:auth_sign-in.post.errorMessage", {
        returnObjects: true,
      }),
      to: request.t("paths:auth_sign-in.url"),
    });
  },
];

const signOut = [
  csrfSyncGuard,
  async (request: Request, _response: Response, _next: NextFunction) => {
    await passportLocal.logOut(request);
    return request.prg.success({
      message: request.t("paths:auth_sign-out.post.successMessage"),
      to: request.t("paths:_.url"),
    });
  },
  (error: unknown, request: Request, _response: Response, _next: NextFunction) => {
    return request.prg.error({
      error,
      message: request.t("paths:auth_sign-out.post.errorMessage", {
        returnObjects: true,
      }),
      to: request.t("paths:_.url"),
    });
  },
];

export const uiAuthController = {
  renderSignUpPage,
  signUp,
  renderSignInPage,
  signIn,
  signOut,
};
