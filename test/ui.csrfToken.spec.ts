import { describe, expect, test } from "@jest/globals";
import type { Response } from "supertest";
import { serializers } from "../jest.serializers";
import { spies } from "../jest.spies";
import { uiCsrfTokenClient } from "./ui.csrfToken.client";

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

describe("GET /csrf-token", () => {
  test("should get the CSRF token", async () => {
    const response = await uiCsrfTokenClient.getCsrfToken();
    assert(response, {
      status: 200,
    });
  });
});
