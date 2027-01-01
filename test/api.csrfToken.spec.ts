import { describe, expect, test } from "@jest/globals";
import type { Response } from "supertest";
import { agent } from "../jest.agent";
import { serializers } from "../jest.serializers";
import { spies } from "../jest.spies";
import { apiCsrfTokenClient } from "./api.csrfToken.client";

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

describe("GET /api/csrf-token", () => {
  test("should get the CSRF token", async () => {
    const response = await apiCsrfTokenClient.getCsrfToken();
    assert(response, {
      status: 200,
    });
  });
});
