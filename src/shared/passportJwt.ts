import type { Request, Response } from "express";
import { ExtractJwt, Strategy } from "passport-jwt";
import { authService } from "../services/auth";
import { usersService } from "../services/users";
import { env } from "./env";
import { logger } from "./logger";

const strategy = new Strategy(
  {
    algorithms: ["HS256"],
    audience: "api",
    issuer: env.app.name,
    jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
    secretOrKey: env.security.accessToken.secret,
  },
  async (payload, done) => {
    try {
      const user = await usersService.getUser(payload.sub);
      return done(null, user);
    } catch (error) {
      if (error instanceof usersService.UserNotFoundException) {
        return done(null, false);
      }

      return done(error);
    }
  },
);

async function issueAuthToken(userId: Express.User["id"], _request: Request, response: Response) {
  const accessToken = await authService.issueAccessToken(userId);
  const refreshToken = await authService.issueRefreshToken(userId);

  response.cookie(env.security.refreshToken.name, refreshToken, {
    httpOnly: true,
    maxAge: env.security.refreshToken.maxAge,
    path: "/api",
    sameSite: env.security.refreshToken.sameSite,
    secure: env.security.refreshToken.secure,
  });

  return {
    accessToken,
  };
}

async function refreshAuthToken(request: Request, response: Response) {
  const refreshToken = request.cookies[env.security.refreshToken.name];
  const payload = await authService.verifyRefreshToken(refreshToken);
  return issueAuthToken(payload.userId, request, response);
}

async function revokeAuthToken(request: Request, response: Response) {
  const refreshToken = request.cookies[env.security.refreshToken.name];

  response.clearCookie(env.security.refreshToken.name, {
    httpOnly: true,
    path: "/api",
    sameSite: env.security.refreshToken.sameSite,
    secure: env.security.refreshToken.secure,
  });

  try {
    await authService.revokeRefreshToken(refreshToken);
    return true;
  } catch (error) {
    logger.emit("ERROR", "Revoke auth token failed", {
      exception: error,
    });
    return false;
  }
}

export const passportJwt = {
  strategy,
  issueAuthToken,
  refreshAuthToken,
  revokeAuthToken,
};
