import crypto from "node:crypto";
import jsonwebtoken from "jsonwebtoken";
import Postgres from "pg";
import type { SignUpDto } from "../schemas/SignUpDto";
import type { User } from "../schemas/User";
import { env } from "../shared/env";
import { exceptions } from "../shared/exceptions";
import { logger } from "../shared/logger";
import { passwords } from "../shared/passwords";
import { postgres } from "../shared/postgres";
import { redis } from "../shared/redis";
import { traces } from "../shared/traces";
import { usersService } from "./users";

const tracer = traces.getTracer("auth");

class InvalidCredentialsException extends exceptions.UnauthorizedException {
  constructor() {
    super("Invalid credentials");
  }
}

class InvalidRefreshTokenException extends exceptions.UnauthorizedException {
  constructor() {
    super("Invalid refresh token");
  }
}

class PasswordsMismatchException extends exceptions.BusinessRuleViolationException {
  constructor() {
    super("Passwords mismatch");
  }
}

class UserAlreadyExistsException extends exceptions.AlreadyExistsException {
  constructor() {
    super("User already exists");
  }
}

async function signUp(dto: SignUpDto) {
  return tracer.startActiveSpan("auth.signUp", async () => {
    if (dto.password !== dto.passwordConfirmation) {
      throw new PasswordsMismatchException();
    }

    try {
      const hashedPassword = await passwords.hash(dto.password);
      const userResult = await postgres.query<Pick<User, "id" | "slug">>({
        text: `
          INSERT INTO
            "users" (
              "email",
              "name",
              "password"
            )
          VALUES
            ($1, $2, $3)
          RETURNING
            "users"."id",
            "users"."slug";
        `,
        values: [dto.email, dto.name, hashedPassword],
      });
      const user = userResult.rows[0];
      /* istanbul ignore next */
      if (!user) {
        throw new Error("Unexpected Error");
      }

      return {
        id: user.id,
      };
    } catch (error) {
      if (error instanceof Postgres.DatabaseError && error.code === "23505" && error.constraint === "users_email_key") {
        throw new UserAlreadyExistsException();
      }

      throw error;
    }
  });
}

async function verifyCredentials(email: User["email"], password: string) {
  return tracer.startActiveSpan("auth.verifyCredentials", async () => {
    const userResult = await postgres.query<
      Pick<User, "id" | "slug"> & {
        password: string;
      }
    >({
      text: `
        SELECT
          "users"."id",
          "users"."password",
          "users"."slug"
        FROM
          "users"
        WHERE
          "users"."email" = $1;
      `,
      values: [email],
    });
    const user = userResult.rows[0];

    const digest = user ? user.password : passwords.DUMMY_PASSWORD;
    const isVerified = await passwords.verify(digest, password);
    if (!user || !isVerified) {
      throw new InvalidCredentialsException();
    }

    const needsRehash = passwords.needsRehash(user.password);
    if (needsRehash) {
      try {
        const hashedPassword = await passwords.hash(password);
        await postgres.query({
          text: `
            UPDATE "users"
            SET
              "password" = $2
            WHERE
              "users"."id" = $1;
          `,
          values: [user.id, hashedPassword],
        });
      } catch (error) {
        logger.emit("ERROR", "Password rehash failed", {
          exception: error,
        });
      }
    }

    return {
      id: user.id,
    };
  });
}

async function issueAccessToken(userId: User["id"]) {
  return tracer.startActiveSpan("auth.issueAccessToken", (span) => {
    span.setAttributes({
      "user.id": userId,
    });

    return jsonwebtoken.sign(
      {
        sub: userId,
      },
      env.security.accessToken.secret,
      {
        algorithm: "HS256",
        audience: "api",
        expiresIn: env.security.accessToken.expiresIn,
        issuer: env.app.name,
      },
    );
  });
}

async function issueRefreshToken(userId: User["id"]) {
  return tracer.startActiveSpan("auth.issueRefreshToken", async (span) => {
    span.setAttributes({
      "user.id": userId,
    });

    const refreshToken = crypto.randomBytes(64).toString("base64url");
    await redis.setEx(
      getRefreshTokenKey(refreshToken),
      env.security.refreshToken.maxAge / 1000,
      JSON.stringify({
        userId,
      }),
    );
    return refreshToken;
  });
}

async function revokeRefreshToken(refreshToken: string) {
  return tracer.startActiveSpan("auth.revokeRefreshToken", async () => {
    return redis.del(getRefreshTokenKey(refreshToken));
  });
}

async function verifyRefreshToken(refreshToken: string) {
  return tracer.startActiveSpan("auth.verifyRefreshToken", async () => {
    const payloadResult = await redis.getDel(getRefreshTokenKey(refreshToken));
    if (!payloadResult) {
      throw new InvalidRefreshTokenException();
    }

    const payload = JSON.parse(payloadResult);

    try {
      await usersService.getUser(payload.userId);
    } catch (error) {
      if (error instanceof usersService.UserNotFoundException) {
        throw new InvalidRefreshTokenException();
      }

      throw error;
    }

    return payload;
  });
}

function getRefreshTokenKey(refreshToken: string) {
  const hash = crypto.createHash("sha256").update(refreshToken).digest("hex");
  return `${env.app.name}:refreshTokens:${hash}`;
}

export const authService = {
  InvalidCredentialsException,
  InvalidRefreshTokenException,
  PasswordsMismatchException,
  UserAlreadyExistsException,
  signUp,
  verifyCredentials,
  issueAccessToken,
  issueRefreshToken,
  revokeRefreshToken,
  verifyRefreshToken,
};
