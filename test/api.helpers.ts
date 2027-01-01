import jwt from "jsonwebtoken";
import { agent } from "../jest.agent";
import { env } from "../src/shared/env";

async function getCsrfToken() {
  const response = await agent.fetch("/api/csrf-token", {
    method: "GET",
  });
  const body = response.body;
  return body.csrfToken;
}

function issueAccessToken(sub: string) {
  return jwt.sign(
    {
      sub,
    },
    env.security.accessToken.secret,
    {
      algorithm: "HS256",
      audience: "api",
      expiresIn: env.security.accessToken.expiresIn,
      issuer: env.app.name,
    },
  );
}

export const apiHelpers = {
  getCsrfToken,
  issueAccessToken,
};
