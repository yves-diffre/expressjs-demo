import { beforeEach, describe, expect, test } from "@jest/globals";
import type { Response } from "supertest";
import { serializers } from "../jest.serializers";
import { spies } from "../jest.spies";
import { uiContactClient } from "./ui.contact.client";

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

  for (const spyInstance of [spies.logger.instance.emit, spies.mailer.sendMail]) {
    expect(serializers.spyInstance(spyInstance)).toMatchSnapshot();
  }
}

describe("GET /contact", () => {
  test("should render the “contact” page", async () => {
    const response = await uiContactClient.renderContactPage();
    assert(response, {
      status: 200,
    });
  });
});

describe("POST /contact/send-contact", () => {
  beforeEach(async () => {
    await uiContactClient.renderContactPage();
  });

  test("should not send the contact when the body is empty", async () => {
    const response = await uiContactClient.sendContact({
      data: null,
    });
    assert(response, {
      status: 200,
    });
  });

  test("should not send the contact when the CSRF token is invalid", async () => {
    const response = await uiContactClient.sendContact({
      data: {
        "X-CSRF-Token": "",
      },
    });
    assert(response, {
      status: 200,
    });
  });

  test("should not send the contact when the body is invalid", async () => {
    const response = await uiContactClient.sendContact({
      data: {
        senderEmail: "",
        senderName: "",
        subject: "",
        text: "",
      },
    });
    assert(response, {
      status: 200,
    });
  });

  test("should not send the contact when an unexpected error occurred", async () => {
    spies.mailer.sendMail.mockImplementationOnce(() => {
      return Promise.reject(new Error("Unexpected Error"));
    });
    const response = await uiContactClient.sendContact();
    assert(response, {
      status: 200,
    });
  });

  test("should send the contact", async () => {
    const response = await uiContactClient.sendContact();
    assert(response, {
      status: 200,
    });
  });
});
