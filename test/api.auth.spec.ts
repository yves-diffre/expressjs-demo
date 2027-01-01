import { afterEach, beforeEach, describe, expect, test } from "@jest/globals";
import type { Response } from "supertest";
import { agent } from "../jest.agent";
import { serializers } from "../jest.serializers";
import { spies } from "../jest.spies";
import { env } from "../src/shared/env";
import { apiAuthClient } from "./api.auth.client";

agent.accept("application/json");

async function assert(
  response: Response,
  expected: {
    isAuthenticated: boolean;
    status: number;
  },
) {
  const status = response.status;
  expect(status).toBe(expected.status);

  const snapshot = serializers.json(response);
  expect(snapshot).toMatchSnapshot();

  for (const spyInstance of [spies.logger.instance.emit]) {
    expect(serializers.spyInstance(spyInstance)).toMatchSnapshot();
  }

  const isAuthenticated = response.get("Set-Cookie")?.some((cookie) => {
    return cookie.startsWith(env.security.refreshToken.name) && !cookie.includes("1970 00:00:00");
  });
  expect(isAuthenticated).toBe(expected.isAuthenticated);
}

afterEach(async () => {
  await apiAuthClient.signOut();
});

describe("POST /api/auth/sign-up", () => {
  test("should not sign up the user when the body is empty", async () => {
    const response = await apiAuthClient.signUp({
      data: null,
    });
    await assert(response, {
      isAuthenticated: false,
      status: 400,
    });
  });

  test("should not sign up the user when the body is invalid", async () => {
    const response = await apiAuthClient.signUp({
      data: {
        email: "",
        name: "",
        password: "",
        passwordConfirmation: "",
      },
    });
    await assert(response, {
      isAuthenticated: false,
      status: 422,
    });
  });

  test("should not sign up the user when the password confirmation does not match the password", async () => {
    const response = await apiAuthClient.signUp({
      data: {
        passwordConfirmation: "P@ssw0rd-422-01",
      },
    });
    await assert(response, {
      isAuthenticated: false,
      status: 422,
    });
  });

  test("should not sign up the user when the email already exists", async () => {
    const response = await apiAuthClient.signUp({
      data: {
        email: "test@example.com",
        name: "Test",
      },
    });
    await assert(response, {
      isAuthenticated: false,
      status: 409,
    });
  });

  test("should not sign up the user when an unexpected error occurred", async () => {
    spies.postgres.query
      .whenCalledWith(
        expect.objectContaining({
          text: expect.stringContaining("INSERT"),
        }),
      )
      .mockImplementationOnce(() => {
        return Promise.reject(new Error("Unexpected Error"));
      });
    const response = await apiAuthClient.signUp();
    await assert(response, {
      isAuthenticated: false,
      status: 500,
    });
  });

  test("should sign up the user", async () => {
    const response = await apiAuthClient.signUp();
    await assert(response, {
      isAuthenticated: true,
      status: 200,
    });
  });
});

describe("POST /api/auth/sign-in", () => {
  test("should not sign in the user when the body is empty", async () => {
    const response = await apiAuthClient.signIn({
      data: null,
    });
    await assert(response, {
      isAuthenticated: false,
      status: 400,
    });
  });

  test("should not sign in the user when the body is invalid", async () => {
    const response = await apiAuthClient.signIn({
      data: {
        email: "",
        password: "",
      },
    });
    await assert(response, {
      isAuthenticated: false,
      status: 422,
    });
  });

  test("should not sign in the user when it is not found", async () => {
    const response = await apiAuthClient.signIn({
      data: {
        email: "test-401-01@example.com",
      },
    });
    await assert(response, {
      isAuthenticated: false,
      status: 401,
    });
  });

  test("should not sign in the user when the password is wrong", async () => {
    const response = await apiAuthClient.signIn({
      data: {
        password: "P@ssw0rd-401-01",
      },
    });
    await assert(response, {
      isAuthenticated: false,
      status: 401,
    });
  });

  test("should not sign in the user when an unexpected error occurred", async () => {
    spies.postgres.query
      .whenCalledWith(
        expect.objectContaining({
          text: expect.stringContaining("users"),
        }),
      )
      .mockImplementationOnce(() => {
        return Promise.reject(new Error("Unexpected Error"));
      });
    const response = await apiAuthClient.signIn();
    await assert(response, {
      isAuthenticated: false,
      status: 500,
    });
  });

  test("should sign in the user", async () => {
    const response = await apiAuthClient.signIn();
    await assert(response, {
      isAuthenticated: true,
      status: 200,
    });
  });

  test("should sign in the user when the password needs rehash and an unexpected error occurred", async () => {
    spies.passwords.hash.mockImplementationOnce(() => {
      return Promise.reject(new Error("Unexpected Error"));
    });
    spies.passwords.needsRehash.mockImplementationOnce(() => {
      return true;
    });
    const response = await apiAuthClient.signIn();
    await assert(response, {
      isAuthenticated: true,
      status: 200,
    });
  });

  test("should sign in the user when the password needs rehash", async () => {
    spies.passwords.needsRehash.mockImplementationOnce(() => {
      return true;
    });
    const response = await apiAuthClient.signIn();
    await assert(response, {
      isAuthenticated: true,
      status: 200,
    });
  });
});

describe("POST /api/auth/sign-out", () => {
  beforeEach(async () => {
    await apiAuthClient.signIn();
  });

  test("should not sign out the user when the CSRF token is invalid", async () => {
    const response = await apiAuthClient.signOut({
      headers: {
        "X-CSRF-Token": "",
      },
    });
    await assert(response, {
      isAuthenticated: false,
      status: 403,
    });
  });

  test("should not sign out the user when the user is unauthenticated", async () => {
    await apiAuthClient.signOut();
    const response = await apiAuthClient.signOut();
    await assert(response, {
      isAuthenticated: false,
      status: 401,
    });
  });

  test("should not sign out the user when the refresh token is invalid", async () => {
    await apiAuthClient.signOut();
    const response = await apiAuthClient.signOut({
      cookies: ["refresh_token=nad6P52x1htwEHIn4JnTJZfbU99x30Pzlg0Q8ZjkjZ_Vk0F6unh8iphvcZaP-cRuqlQN5EvQ_jjSUwMFI3mYOQ"],
    });
    await assert(response, {
      isAuthenticated: false,
      status: 204,
    });
  });

  test("should sign out the user when an unexpected error occurred", async () => {
    spies.redis.del.mockImplementationOnce(() => {
      return Promise.reject(new Error("Unexpected Error"));
    });
    const response = await apiAuthClient.signOut();
    await assert(response, {
      isAuthenticated: false,
      status: 204,
    });
  });

  test("should sign out the user", async () => {
    const response = await apiAuthClient.signOut();
    await assert(response, {
      isAuthenticated: false,
      status: 204,
    });
  });
});

describe("POST /api/auth/refresh", () => {
  beforeEach(async () => {
    await apiAuthClient.signIn();
  });

  test("should not refresh the auth token of the user when the CSRF token is invalid", async () => {
    const response = await apiAuthClient.refreshToken({
      headers: {
        "X-CSRF-Token": "",
      },
    });
    await assert(response, {
      isAuthenticated: false,
      status: 403,
    });
  });

  test("should not refresh the auth token of the user when the user is unauthenticated", async () => {
    await apiAuthClient.signOut();
    const response = await apiAuthClient.refreshToken();
    await assert(response, {
      isAuthenticated: false,
      status: 401,
    });
  });

  test("should not refresh the auth token of the user when the refresh token is invalid", async () => {
    await apiAuthClient.signOut();
    const response = await apiAuthClient.refreshToken({
      cookies: ["refresh_token=nad6P52x1htwEHIn4JnTJZfbU99x30Pzlg0Q8ZjkjZ_Vk0F6unh8iphvcZaP-cRuqlQN5EvQ_jjSUwMFI3mYOQ"],
    });
    await assert(response, {
      isAuthenticated: false,
      status: 401,
    });
  });

  test("should not refresh the auth token of the user when it is not found", async () => {
    spies.redis.getDel.whenCalledWith(expect.stringContaining("refreshTokens")).mockImplementationOnce(() => {
      return Promise.resolve(JSON.stringify("{userId:404}"));
    });
    const response = await apiAuthClient.refreshToken();
    await assert(response, {
      isAuthenticated: false,
      status: 401,
    });
  });

  test("should not refresh the auth token of the user when an unexpected error occurred", async () => {
    spies.postgres.query
      .whenCalledWith(
        expect.objectContaining({
          text: expect.stringContaining("users"),
        }),
      )
      .mockImplementationOnce(() => {
        return Promise.reject(new Error("Unexpected Error"));
      });
    spies.redis.get.whenCalledWith(expect.stringContaining("users")).mockImplementationOnce(() => {
      return Promise.resolve(null);
    });
    const response = await apiAuthClient.refreshToken();
    await assert(response, {
      isAuthenticated: false,
      status: 500,
    });
  });

  test("should refresh the auth token of the user", async () => {
    const response = await apiAuthClient.refreshToken();
    await assert(response, {
      isAuthenticated: true,
      status: 200,
    });
  });
});
