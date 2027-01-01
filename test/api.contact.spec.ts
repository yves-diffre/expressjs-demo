import { describe, expect, test } from "@jest/globals";
import type { Response } from "supertest";
import { agent } from "../jest.agent";
import { serializers } from "../jest.serializers";
import { spies } from "../jest.spies";
import { apiContactClient } from "./api.contact.client";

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

  for (const spyInstance of [spies.logger.instance.emit, spies.mailer.sendMail]) {
    expect(serializers.spyInstance(spyInstance)).toMatchSnapshot();
  }
}

describe("POST /api/contact", () => {
  test("should not send the contact when the body is empty", async () => {
    const response = await apiContactClient.sendContact({
      data: null,
    });
    assert(response, {
      status: 400,
    });
  });

  test("should not send the contact when the body is invalid", async () => {
    const response = await apiContactClient.sendContact({
      data: {
        senderEmail: "",
        senderName: "",
        subject: "",
        text: "",
      },
    });
    assert(response, {
      status: 422,
    });
  });

  test("should not send the contact when an unexpected error occurred", async () => {
    spies.mailer.sendMail.mockImplementationOnce(() => {
      return Promise.reject(new Error("Unexpected Error"));
    });
    const response = await apiContactClient.sendContact();
    assert(response, {
      status: 500,
    });
  });

  test("should send the contact", async () => {
    const response = await apiContactClient.sendContact();
    assert(response, {
      status: 204,
    });
  });
});
