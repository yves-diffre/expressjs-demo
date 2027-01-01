import { describe, expect, test } from "@jest/globals";
import type { Response } from "supertest";
import { serializers } from "../jest.serializers";
import { spies } from "../jest.spies";
import { uiErrorClient } from "./ui.error.client";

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

describe("GET /404", () => {
  test("should handle the error", async () => {
    const response = await uiErrorClient.handleError();
    assert(response, {
      status: 404,
    });
  });
});
