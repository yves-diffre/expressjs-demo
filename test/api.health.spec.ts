import { describe, expect, test } from "@jest/globals";
import type { Response } from "supertest";
import { agent } from "../jest.agent";
import { serializers } from "../jest.serializers";
import { spies } from "../jest.spies";
import { apiHealthClient } from "./api.health.client";

agent.accept("application/json");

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

describe("GET /api/health", () => {
  test("should not get the health when an unexpected error occurred", async () => {
    spies.postgres.query.mockImplementationOnce(() => {
      return Promise.reject(new Error("Unexpected Error"));
    });
    spies.redis.ping.mockImplementationOnce(() => {
      return Promise.reject(new Error("Unexpected Error"));
    });
    const response = await apiHealthClient.getHealth();
    assert(response, {
      status: 503,
    });
  });

  test("should get the health", async () => {
    const response = await apiHealthClient.getHealth();
    assert(response, {
      status: 200,
    });
  });
});
