import type { Request } from "express";
import { Strategy } from "passport-local";
import { authService } from "../services/auth";
import { logger } from "./logger";

const strategy = new Strategy(
  {
    passwordField: "password",
    usernameField: "email",
  },
  async (email, password, done) => {
    try {
      const user = await authService.verifyCredentials(email, password);
      return done(null, user);
    } catch (error) {
      return done(error);
    }
  },
);

async function logIn(user: Express.User, request: Request) {
  return new Promise<Express.User | false>((resolve) => {
    request.logIn(user, (error) => {
      if (error) {
        logger.emit("ERROR", "Log in failed", {
          exception: error,
        });
        return resolve(false);
      }

      return resolve(user);
    });
  });
}

async function logOut(request: Request) {
  return new Promise<boolean>((resolve) => {
    request.logOut((error) => {
      if (error) {
        logger.emit("ERROR", "Log out failed", {
          exception: error,
        });
        return resolve(false);
      }

      return resolve(true);
    });
  });
}

export const passportLocal = {
  strategy,
  logIn,
  logOut,
};
