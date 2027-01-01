import { beforeAll, describe, expect, test } from "@jest/globals";
import type { Response } from "supertest";
import { agent } from "../jest.agent";
import { serializers } from "../jest.serializers";
import { spies } from "../jest.spies";
import { apiAuthClient } from "./api.auth.client";
import { apiHelpers } from "./api.helpers";
import { apiUserClient } from "./api.user.client";

agent.accept("application/json");

const accessTokens = {
  "200-01": "",
  "401-01": apiHelpers.issueAccessToken("7de2964c-6316-4549-963e-72ef1a5f163b"),
};

function assert(
  response: Response,
  expected: {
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
}

beforeAll(async () => {
  const signInResponse = await apiAuthClient.signIn();
  accessTokens["200-01"] = signInResponse.body.accessToken;
});

describe("GET /api/user", () => {
  test("should not get the user when the user is unauthenticated", async () => {
    await apiAuthClient.signOut();
    const response = await apiUserClient.getUser({
      headers: {
        Authorization: `bearer ${accessTokens["401-01"]}`,
      },
    });
    assert(response, {
      status: 401,
    });
    await apiAuthClient.signIn();
  });

  test("should not get the user when an unexpected error occurred", async () => {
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
    const response = await apiUserClient.getUser({
      headers: {
        Authorization: `bearer ${accessTokens["200-01"]}`,
      },
    });
    assert(response, {
      status: 500,
    });
  });

  test("should get the user", async () => {
    const response = await apiUserClient.getUser({
      headers: {
        Authorization: `bearer ${accessTokens["200-01"]}`,
      },
    });
    assert(response, {
      status: 200,
    });
  });
});
