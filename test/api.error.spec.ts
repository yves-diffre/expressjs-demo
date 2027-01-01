import { describe, expect, test } from "@jest/globals";
import type { Response } from "supertest";
import { agent } from "../jest.agent";
import { serializers } from "../jest.serializers";
import { spies } from "../jest.spies";
import { apiErrorClient } from "./api.error.client";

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

describe("GET /api/404", () => {
  test("should handle the error", async () => {
    const response = await apiErrorClient.handleError();
    assert(response, {
      status: 404,
    });
  });
});
