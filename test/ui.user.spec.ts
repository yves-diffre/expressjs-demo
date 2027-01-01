import { beforeAll, describe, expect, test } from "@jest/globals";
import type { Response } from "supertest";
import { serializers } from "../jest.serializers";
import { spies } from "../jest.spies";
import { uiAuthClient } from "./ui.auth.client";
import { uiUserClient } from "./ui.user.client";

function assert(
  response: Response,
  expected: {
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
}

beforeAll(async () => {
  await uiAuthClient.signIn();
});

describe("GET /user", () => {
  test("should not render the “your home” page when the user is unauthenticated", async () => {
    await uiAuthClient.signOut();
    const response = await uiUserClient.renderUserHomePage();
    assert(response, {
      status: 302,
    });
    await uiAuthClient.signIn();
  });

  test("should not render the “your home” page when an unexpected error occurred", async () => {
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
      return Promise.reject(new Error("Unexpected Error"));
    });
    const response = await uiUserClient.renderUserHomePage();
    assert(response, {
      status: 500,
    });
  });

  test("should render the “your home” page", async () => {
    const response = await uiUserClient.renderUserHomePage();
    assert(response, {
      status: 200,
    });
  });
});
