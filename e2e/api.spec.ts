import fs from "node:fs";
import { type APIResponse, expect, test } from "@playwright/test";

test.use({
  extraHTTPHeaders: {
    Accept: "application/json",
  },
});

test("API", async ({ browserName, request }) => {
  let accessToken: string;
  let location: string;

  const assert = async (
    name: string,
    response: APIResponse,
    expected: {
      status: number;
    },
  ) => {
    const status = response.status();
    expect(status).toBe(expected.status);

    const text = await response.text();
    const body = text ? JSON.parse(text) : {};
    const snapshot = JSON.stringify(body)
      .replace(/\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z?/g, "1970-01-01T00:00:00.000Z")
      .replace(/[0-9a-f]{256}/g, "0".repeat(256))
      .replace(/[0-9a-f]{32}/g, "0".repeat(32))
      .replace(
        /[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}/g,
        "00000000-0000-0000-0000-000000000000",
      )
      .replace(
        /e[yw][A-Za-z0-9-_]+\.(?:e[yw][A-Za-z0-9-_]+)?\.[A-Za-z0-9-_]{2,}(?:(?:\.[A-Za-z0-9-_]{2,}){2})?/g,
        "000000000000000000000000000000000000.0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000.0000000000000000000000000000000000000000000",
      );
    expect.soft(snapshot).toMatchSnapshot({
      name: `${name}.txt`,
    });
  };

  await test.step("should get the articles", async () => {
    const response = await request.fetch("/api/articles", {
      method: "GET",
    });
    await assert("should-get-the-articles", response, {
      status: 200,
    });
  });

  await test.step("should get the article", async () => {
    const response = await request.fetch("/api/articles/6098d5f2-1cfc-444a-99a6-355b3c905a32", {
      method: "GET",
    });
    await assert("should-get-the-article", response, {
      status: 200,
    });
  });

  await test.step("should send the contact", async () => {
    const response = await request.fetch("/api/contact", {
      data: {
        senderEmail: "test@example.com",
        senderName: "Test",
        subject: "Lorem ipsum dolor.",
        text: "Lorem ipsum dolor sit amet consectetur.",
      },
      method: "POST",
    });
    await assert("should-send-the-contact", response, {
      status: 204,
    });
  });

  await test.step("should sign in the user", async () => {
    const response = await request.fetch("/api/auth/sign-in", {
      data: {
        email: "test@example.com",
        password: "P@ssw0rd",
      },
      method: "POST",
    });
    await assert("should-sign-in-the-user", response, {
      status: 200,
    });
    const responseBody = await response.json();
    accessToken = responseBody.accessToken;
  });

  await test.step("should refresh the auth token of the user", async () => {
    const csrfTokenResponse = await request.fetch("/api/csrf-token", {
      method: "GET",
    });
    const csrfTokenBody = await csrfTokenResponse.json();
    const response = await request.fetch("/api/auth/refresh", {
      headers: {
        "X-CSRF-Token": csrfTokenBody.csrfToken,
      },
      method: "POST",
    });
    await assert("should-refresh-the-auth-token-of-the-user", response, {
      status: 200,
    });
    const responseBody = await response.json();
    accessToken = responseBody.accessToken;
  });

  await test.step("should get the health", async () => {
    const response = await request.fetch("/api/health", {
      method: "GET",
    });
    await assert("should-get-the-health", response, {
      status: 200,
    });
  });

  await test.step("should get the user", async () => {
    const response = await request.fetch("/api/user", {
      headers: {
        Authorization: `bearer ${accessToken}`,
      },
      method: "GET",
    });
    await assert("should-get-the-user", response, {
      status: 200,
    });
  });

  await test.step("should get the articles of the user", async () => {
    const response = await request.fetch("/api/user/articles", {
      headers: {
        Authorization: `bearer ${accessToken}`,
      },
      method: "GET",
    });
    await assert("should-get-the-articles-of-the-user", response, {
      status: 200,
    });
  });

  await test.step("should create an article of the user", async () => {
    const response = await request.fetch("/api/user/articles", {
      headers: {
        Authorization: `bearer ${accessToken}`,
      },
      method: "POST",
      multipart: {
        description: "Lorem ipsum dolor.",
        image: {
          name: "poster.jpg",
          buffer: fs.readFileSync("fixtures/poster.jpg"),
          mimeType: "image/jpeg",
        },
        name: `E2E (API-${browserName})`,
        status: "Draft",
        text: "Lorem ipsum dolor sit amet consectetur.",
      },
    });
    location = response.headers().location as string;
    await assert("should-create-an-article-of-the-user", response, {
      status: 201,
    });
  });

  await test.step("should get the article of the user", async () => {
    const response = await request.fetch(location, {
      headers: {
        Authorization: `bearer ${accessToken}`,
      },
      method: "GET",
    });
    await assert("should-get-the-article-of-the-user", response, {
      status: 200,
    });
  });

  await test.step("should update the article of the user", async () => {
    const response = await request.fetch(location, {
      headers: {
        Authorization: `bearer ${accessToken}`,
      },
      method: "PATCH",
      multipart: {
        description: "Updated lorem ipsum dolor.",
        image: {
          name: "updated-poster.jpg",
          buffer: fs.readFileSync("fixtures/updated-poster.jpg"),
          mimeType: "image/jpeg",
        },
        name: `Updated E2E (API-${browserName})`,
        status: "Published",
        text: "Updated lorem ipsum dolor sit amet consectetur.",
      },
    });
    await assert("should-update-the-article-of-the-user", response, {
      status: 204,
    });
  });

  await test.step("should delete the article of the user", async () => {
    const response = await request.fetch(location, {
      headers: {
        Authorization: `bearer ${accessToken}`,
      },
      method: "DELETE",
    });
    await assert("should-delete-the-article-of-the-user", response, {
      status: 204,
    });
  });

  await test.step("should sign out the user", async () => {
    const csrfTokenResponse = await request.fetch("/api/csrf-token", {
      method: "GET",
    });
    const csrfTokenBody = await csrfTokenResponse.json();
    const response = await request.fetch("/api/auth/sign-out", {
      headers: {
        "X-CSRF-Token": csrfTokenBody.csrfToken,
      },
      method: "POST",
    });
    await assert("should-sign-out-the-user", response, {
      status: 204,
    });
  });
});
