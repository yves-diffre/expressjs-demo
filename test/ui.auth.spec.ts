import { afterEach, beforeEach, describe, expect, test } from "@jest/globals";
import type { Response } from "supertest";
import { serializers } from "../jest.serializers";
import { spies } from "../jest.spies";
import { uiAuthClient } from "./ui.auth.client";
import { uiUserClient } from "./ui.user.client";

async function assert(
  response: Response,
  expected: {
    isAuthenticated: boolean;
    status: number;
  },
) {
  const status = response.status;
  expect(status).toBe(expected.status);

  const snapshot = serializers.html(response);
  expect(snapshot).toMatchSnapshot();

  for (const spyInstance of [spies.logger.instance.emit]) {
    expect(serializers.spyInstance(spyInstance)).toMatchSnapshot();
  }

  const ping = await uiUserClient.renderUserHomePage();
  const isAuthenticated = ping.status === 200;
  expect(isAuthenticated).toBe(expected.isAuthenticated);
}

afterEach(async () => {
  await uiAuthClient.signOut();
});

describe("GET /auth/sign-up", () => {
  test("should render the “sign up” page", async () => {
    const response = await uiAuthClient.renderSignUpPage();
    await assert(response, {
      isAuthenticated: false,
      status: 200,
    });
  });

  test("should redirect to the “your home” page when the user is authenticated", async () => {
    await uiAuthClient.signIn();
    const response = await uiAuthClient.renderSignUpPage();
    assert(response, {
      isAuthenticated: true,
      status: 302,
    });
    await uiAuthClient.signOut();
  });
});

describe("POST /auth/sign-up", () => {
  beforeEach(async () => {
    await uiAuthClient.renderSignUpPage();
  });

  test("should not sign up the user when the body is empty", async () => {
    const response = await uiAuthClient.signUp({
      data: null,
    });
    await assert(response, {
      isAuthenticated: false,
      status: 200,
    });
  });

  test("should not sign up the user when the CSRF token is invalid", async () => {
    const response = await uiAuthClient.signUp({
      data: {
        "X-CSRF-Token": "",
      },
    });
    await assert(response, {
      isAuthenticated: false,
      status: 200,
    });
  });

  test("should not sign up the user when the body is invalid", async () => {
    const response = await uiAuthClient.signUp({
      data: {
        email: "",
        name: "",
        password: "",
        passwordConfirmation: "",
      },
    });
    await assert(response, {
      isAuthenticated: false,
      status: 200,
    });
  });

  test("should not sign up the user when the password confirmation does not match the password", async () => {
    const response = await uiAuthClient.signUp({
      data: {
        passwordConfirmation: "P@ssw0rd-422-01",
      },
    });
    await assert(response, {
      isAuthenticated: false,
      status: 200,
    });
  });

  test("should not sign up the user when the email already exists", async () => {
    const response = await uiAuthClient.signUp({
      data: {
        email: "test@example.com",
        name: "Test",
      },
    });
    await assert(response, {
      isAuthenticated: false,
      status: 200,
    });
  });

  test("should not sign up the user when an unexpected error occurred", async () => {
    spies.postgres.query
      .whenCalledWith(
        expect.objectContaining({
          text: expect.stringContaining("users"),
        }),
      )
      .mockImplementationOnce(() => {
        return {
          rows: [{}],
        };
      });
    const response = await uiAuthClient.signUp();
    await assert(response, {
      isAuthenticated: false,
      status: 200,
    });
  });

  test("should sign up the user", async () => {
    const response = await uiAuthClient.signUp();
    await assert(response, {
      isAuthenticated: true,
      status: 200,
    });
  });
});

describe("GET /auth/sign-in", () => {
  test("should render the “sign in” page", async () => {
    const response = await uiAuthClient.renderSignInPage();
    await assert(response, {
      isAuthenticated: false,
      status: 200,
    });
  });

  test("should redirect to the “your home” page when the user is authenticated", async () => {
    await uiAuthClient.signIn();
    const response = await uiAuthClient.renderSignInPage();
    assert(response, {
      isAuthenticated: true,
      status: 302,
    });
    await uiAuthClient.signOut();
  });
});

describe("POST /auth/sign-in", () => {
  beforeEach(async () => {
    await uiAuthClient.renderSignInPage();
  });

  test("should not sign in the user when the body is empty", async () => {
    const response = await uiAuthClient.signIn({
      data: null,
    });
    await assert(response, {
      isAuthenticated: false,
      status: 200,
    });
  });

  test("should not sign in the user when the CSRF token is invalid", async () => {
    const response = await uiAuthClient.signIn({
      data: {
        "X-CSRF-Token": "",
      },
    });
    await assert(response, {
      isAuthenticated: false,
      status: 200,
    });
  });

  test("should not sign in the user when the body is invalid", async () => {
    const response = await uiAuthClient.signIn({
      data: {
        email: "",
        password: "",
      },
    });
    await assert(response, {
      isAuthenticated: false,
      status: 200,
    });
  });

  test("should not sign in the user when it is not found", async () => {
    const response = await uiAuthClient.signIn({
      data: {
        email: "test-401-01@example.com",
      },
    });
    await assert(response, {
      isAuthenticated: false,
      status: 200,
    });
  });

  test("should not sign in the user when the password is wrong", async () => {
    const response = await uiAuthClient.signIn({
      data: {
        password: "P@ssw0rd-401-01",
      },
    });
    await assert(response, {
      isAuthenticated: false,
      status: 200,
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
    const response = await uiAuthClient.signIn();
    await assert(response, {
      isAuthenticated: false,
      status: 200,
    });
  });

  test("should sign in the user", async () => {
    const response = await uiAuthClient.signIn();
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
    const response = await uiAuthClient.signIn();
    await assert(response, {
      isAuthenticated: true,
      status: 200,
    });
  });

  test("should sign in the user when the password needs rehash", async () => {
    spies.passwords.needsRehash.mockImplementationOnce(() => {
      return true;
    });
    const response = await uiAuthClient.signIn();
    await assert(response, {
      isAuthenticated: true,
      status: 200,
    });
  });

  test("should redirect the user when it is not found", async () => {
    await uiAuthClient.signIn();
    spies.postgres.query
      .whenCalledWith(
        expect.objectContaining({
          text: expect.stringContaining("users"),
        }),
      )
      .mockImplementationOnce(() => {
        return {
          rows: [],
        };
      });
    spies.redis.get.whenCalledWith(expect.stringContaining("users")).mockImplementationOnce(() => {
      return Promise.resolve(null);
    });
    const response = await uiUserClient.renderUserHomePage();
    await assert(response, {
      isAuthenticated: false,
      status: 302,
    });
  });
});

describe("POST /auth/sign-out", () => {
  beforeEach(async () => {
    await uiAuthClient.signIn();
    await uiUserClient.renderUserHomePage();
  });

  test("should not sign out the user when the body is empty", async () => {
    const response = await uiAuthClient.signOut({
      data: null,
    });
    await assert(response, {
      isAuthenticated: true,
      status: 200,
    });
  });

  test("should not sign out the user when the CSRF token is invalid", async () => {
    const response = await uiAuthClient.signOut({
      data: {
        "X-CSRF-Token": "",
      },
    });
    await assert(response, {
      isAuthenticated: true,
      status: 200,
    });
  });

  test("should sign out the user when an unexpected error occurred", async () => {
    spies.redis.del.mockImplementationOnce(() => {
      return Promise.reject(new Error("Unexpected Error"));
    });
    const response = await uiAuthClient.signOut();
    await assert(response, {
      isAuthenticated: false,
      status: 200,
    });
  });

  test("should sign out the user", async () => {
    const response = await uiAuthClient.signOut();
    await assert(response, {
      isAuthenticated: false,
      status: 200,
    });
  });
});
