import fs from "node:fs";
import { beforeAll, beforeEach, describe, expect, test } from "@jest/globals";
import type { Response } from "supertest";
import { serializers } from "../jest.serializers";
import { spies } from "../jest.spies";
import { uiAuthClient } from "./ui.auth.client";
import { uiUserArticlesClient } from "./ui.userArticles.client";

const paths = {
  "200-01": "",
  "404-01": "not-found--7de2964c-6316-4549-963e-72ef1a5f163b",
  "422-02": "422-02",
};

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

  for (const spyInstance of [spies.logger.instance.emit, spies.s3.send]) {
    expect(serializers.spyInstance(spyInstance)).toMatchSnapshot();
  }
}

function capturePath(response: Response) {
  const url = new URL(response.request.url);
  return url.pathname.replace("/user/articles/", "");
}

beforeAll(async () => {
  await uiAuthClient.signIn();
  const response = await uiUserArticlesClient.createUserArticle();
  paths["200-01"] = capturePath(response);
});

describe("GET /user/articles", () => {
  test("should not render the “your articles” page when the user is unauthenticated", async () => {
    await uiAuthClient.signOut();
    const response = await uiUserArticlesClient.renderUserArticlesPage();
    assert(response, {
      status: 302,
    });
    await uiAuthClient.signIn();
  });

  test("should not render the “your articles” page when the parameters are invalid", async () => {
    const response = await uiUserArticlesClient.renderUserArticlesPage({
      params: {
        page: 0,
        pageSize: 101,
      },
    });
    assert(response, {
      status: 422,
    });
  });

  test("should not render the “your articles” page when an unexpected error occurred", async () => {
    spies.postgres.query
      .whenCalledWith(
        expect.objectContaining({
          text: expect.stringContaining("articles"),
        }),
      )
      .mockImplementationOnce(() => {
        return Promise.reject(new Error("Unexpected Error"));
      });
    const response = await uiUserArticlesClient.renderUserArticlesPage();
    assert(response, {
      status: 500,
    });
  });

  test.each([
    {
      testName: "with default pagination",
    },
    {
      testName: "on page 2 with page size set to 1",
      page: 2,
      pageSize: 1,
    },
    {
      testName: "on page 6 with page size set to 1",
      page: 6,
      pageSize: 1,
    },
    {
      testName: "on page 12 with page size set to 1",
      page: 12,
      pageSize: 1,
    },
    {
      testName: "on page 2 with page size set to 10",
      page: 2,
      pageSize: 10,
    },
  ])("should render the “your articles” page $testName", async ({ testName, ...params }) => {
    const response = await uiUserArticlesClient.renderUserArticlesPage({
      params,
    });
    assert(response, {
      status: 200,
    });
  });
});

describe("GET /user/articles/create", () => {
  test("should not render the “create an article” page when the user is unauthenticated", async () => {
    await uiAuthClient.signOut();
    const response = await uiUserArticlesClient.renderCreateUserArticlePage();
    assert(response, {
      status: 302,
    });
    await uiAuthClient.signIn();
  });

  test("should render the “create an article” page", async () => {
    const response = await uiUserArticlesClient.renderCreateUserArticlePage();
    assert(response, {
      status: 200,
    });
  });
});

describe("POST /user/articles/create", () => {
  beforeEach(async () => {
    await uiUserArticlesClient.renderCreateUserArticlePage();
  });

  test("should not create an article of the user when the user is unauthenticated", async () => {
    await uiAuthClient.signOut();
    const response = await uiUserArticlesClient.createUserArticle();
    assert(response, {
      status: 200,
    });
    await uiAuthClient.signIn();
  });

  test("should not create an article of the user when the body is empty", async () => {
    const response = await uiUserArticlesClient.createUserArticle({
      multipart: null,
    });
    assert(response, {
      status: 200,
    });
  });

  test("should not create an article of the user when the CSRF token is invalid", async () => {
    const response = await uiUserArticlesClient.createUserArticle({
      multipart: {
        "X-CSRF-Token": "",
      },
    });
    assert(response, {
      status: 200,
    });
  });

  test("should not create an article of the user when the body is invalid", async () => {
    const response = await uiUserArticlesClient.createUserArticle({
      multipart: {
        name: "",
        description: "",
        status: undefined,
        text: "",
        image: undefined,
      },
    });
    assert(response, {
      status: 200,
    });
  });

  test("should not create an article of the user when the image is missing", async () => {
    const response = await uiUserArticlesClient.createUserArticle({
      multipart: {
        image: undefined,
      },
    });
    assert(response, {
      status: 200,
    });
  });

  test("should not create an article of the user when the image type is unauthorized", async () => {
    const response = await uiUserArticlesClient.createUserArticle({
      multipart: {
        image: fs.createReadStream("fixtures/unknown"),
      },
    });
    assert(response, {
      status: 200,
    });
  });

  test("should not create an article of the user when the upload failed", async () => {
    spies.s3.send.mockImplementationOnce(() => {
      return Promise.reject(new Error("Unexpected Error"));
    });
    const response = await uiUserArticlesClient.createUserArticle();
    assert(response, {
      status: 200,
    });
  });

  test("should not create an article of the user when an unexpected error occurred", async () => {
    spies.postgres.query
      .whenCalledWith(
        expect.objectContaining({
          text: expect.stringContaining("INSERT"),
        }),
      )
      .mockImplementationOnce(() => {
        return Promise.reject(new Error("Unexpected Error"));
      });
    const response = await uiUserArticlesClient.createUserArticle();
    assert(response, {
      status: 200,
    });
  });

  test("should create an article of the user", async () => {
    const response = await uiUserArticlesClient.createUserArticle();
    assert(response, {
      status: 200,
    });

    await uiUserArticlesClient.deleteUserArticle(capturePath(response));
  });
});

describe("GET /user/articles/{userArticleSlug}--{userArticleId}", () => {
  test("should not render the “your article” page when the user is unauthenticated", async () => {
    await uiAuthClient.signOut();
    const response = await uiUserArticlesClient.renderUserArticlePage(paths["200-01"]);
    assert(response, {
      status: 302,
    });
    await uiAuthClient.signIn();
  });

  test("should not render the “your article” page when the URL is invalid", async () => {
    const response = await uiUserArticlesClient.renderUserArticlePage(paths["422-02"]);
    assert(response, {
      status: 422,
    });
  });

  test("should not render the “your article” page when the URL is not found", async () => {
    const response = await uiUserArticlesClient.renderUserArticlePage(paths["404-01"]);
    assert(response, {
      status: 404,
    });
  });

  test("should not render the “your article” page when an unexpected error occurred", async () => {
    spies.postgres.query
      .whenCalledWith(
        expect.objectContaining({
          text: expect.stringContaining("articles"),
        }),
      )
      .mockImplementationOnce(() => {
        return Promise.reject(new Error("Unexpected Error"));
      });
    spies.redis.get.whenCalledWith(expect.stringContaining("userArticles")).mockImplementationOnce(() => {
      return Promise.reject(new Error("Unexpected Error"));
    });
    const response = await uiUserArticlesClient.renderUserArticlePage(paths["200-01"]);
    assert(response, {
      status: 500,
    });
  });

  test("should render the “your article” page", async () => {
    const response = await uiUserArticlesClient.renderUserArticlePage(paths["200-01"]);
    assert(response, {
      status: 200,
    });
  });

  test("should redirect to the “your article” page when the URL has been moved", async () => {
    const response = await uiUserArticlesClient.renderUserArticlePage(`old-${paths["200-01"]}`);
    assert(response, {
      status: 301,
    });
  });
});

describe("POST /user/articles/{userArticleSlug}--{userArticleId}/update", () => {
  beforeEach(async () => {
    await uiUserArticlesClient.renderUserArticlePage(paths["200-01"]);
  });

  test("should not update the article of the user when the user is unauthenticated", async () => {
    await uiAuthClient.signOut();
    const response = await uiUserArticlesClient.updateUserArticle(paths["200-01"]);
    assert(response, {
      status: 200,
    });
    await uiAuthClient.signIn();
  });

  test("should not update the article of the user when the URL is invalid", async () => {
    const response = await uiUserArticlesClient.updateUserArticle(paths["422-02"]);
    assert(response, {
      status: 422,
    });
  });

  test("should not update the article of the user when the URL is not found", async () => {
    const response = await uiUserArticlesClient.updateUserArticle(paths["404-01"]);
    assert(response, {
      status: 404,
    });
  });

  test("should not update the article of the user when it is not found", async () => {
    spies.postgres.query
      .whenCalledWith(
        expect.objectContaining({
          text: expect.stringContaining("UPDATE"),
        }),
      )
      .mockImplementationOnce(() => {
        return Promise.resolve({
          rows: [],
        });
      });
    const response = await uiUserArticlesClient.updateUserArticle(paths["200-01"]);
    assert(response, {
      status: 404,
    });
  });

  test("should not update the article of the user when the body is empty", async () => {
    const response = await uiUserArticlesClient.updateUserArticle(paths["200-01"], {
      multipart: null,
    });
    assert(response, {
      status: 200,
    });
  });

  test("should not update the article of the user when the CSRF token is invalid", async () => {
    const response = await uiUserArticlesClient.updateUserArticle(paths["200-01"], {
      multipart: {
        "X-CSRF-Token": "",
      },
    });
    assert(response, {
      status: 200,
    });
  });

  test("should not update the article of the user when the body is invalid", async () => {
    const response = await uiUserArticlesClient.updateUserArticle(paths["200-01"], {
      multipart: {
        name: "",
        description: "",
        status: undefined,
        text: "",
        image: undefined,
      },
    });
    assert(response, {
      status: 200,
    });
  });

  test("should update the article of the user when the image is missing", async () => {
    const response = await uiUserArticlesClient.updateUserArticle(paths["200-01"], {
      multipart: {
        image: undefined,
      },
    });
    assert(response, {
      status: 200,
    });
    paths["200-01"] = capturePath(response);
  });

  test("should not update the article of the user when the image type is unauthorized", async () => {
    const response = await uiUserArticlesClient.updateUserArticle(paths["200-01"], {
      multipart: {
        image: fs.createReadStream("fixtures/unknown"),
      },
    });
    assert(response, {
      status: 200,
    });
  });

  test("should not update the article of the user when the upload failed", async () => {
    spies.s3.send.mockImplementationOnce(() => {
      return Promise.reject(new Error("Unexpected Error"));
    });
    const response = await uiUserArticlesClient.updateUserArticle(paths["200-01"]);
    assert(response, {
      status: 200,
    });
  });

  test("should not update the article of the user when an unexpected error occurred", async () => {
    spies.postgres.query
      .whenCalledWith(
        expect.objectContaining({
          text: expect.stringContaining("UPDATE"),
        }),
      )
      .mockImplementationOnce(() => {
        return Promise.reject(new Error("Unexpected Error"));
      });
    const response = await uiUserArticlesClient.updateUserArticle(paths["200-01"], {
      multipart: {
        image: undefined,
      },
    });
    assert(response, {
      status: 200,
    });
  });

  test("should update the article of the user", async () => {
    spies.redis.del.whenCalledWith(expect.stringContaining("articles")).mockImplementationOnce(() => {
      return Promise.reject(new Error("Unexpected Error"));
    });
    const response = await uiUserArticlesClient.updateUserArticle(paths["200-01"]);
    assert(response, {
      status: 200,
    });
    paths["200-01"] = capturePath(response);
  });
});

describe("POST /user/articles/{userArticleSlug}--{userArticleId}/delete", () => {
  beforeEach(async () => {
    await uiUserArticlesClient.renderUserArticlePage(paths["200-01"]);
  });

  test("should not delete the article of the user when the user is unauthenticated", async () => {
    await uiAuthClient.signOut();
    const response = await uiUserArticlesClient.deleteUserArticle(paths["200-01"]);
    assert(response, {
      status: 200,
    });
    await uiAuthClient.signIn();
  });

  test("should not delete the article of the user when the URL is invalid", async () => {
    const response = await uiUserArticlesClient.deleteUserArticle(paths["422-02"]);
    assert(response, {
      status: 422,
    });
  });

  test("should not delete the article of the user when the URL is not found", async () => {
    const response = await uiUserArticlesClient.deleteUserArticle(paths["404-01"]);
    assert(response, {
      status: 404,
    });
  });

  test("should not delete the article of the user when it is not found", async () => {
    spies.postgres.query
      .whenCalledWith(
        expect.objectContaining({
          text: expect.stringContaining("DELETE"),
        }),
      )
      .mockImplementationOnce(() => {
        return Promise.resolve({
          rows: [],
        });
      });
    const response = await uiUserArticlesClient.deleteUserArticle(paths["200-01"]);
    assert(response, {
      status: 404,
    });
  });

  test("should not delete the article of the user when the body is empty", async () => {
    const response = await uiUserArticlesClient.deleteUserArticle(paths["200-01"], {
      data: null,
    });
    assert(response, {
      status: 200,
    });
  });

  test("should not delete the article of the user when the CSRF token is invalid", async () => {
    const response = await uiUserArticlesClient.deleteUserArticle(paths["200-01"], {
      data: {
        "X-CSRF-Token": "",
      },
    });
    assert(response, {
      status: 200,
    });
  });

  test("should not delete the article of the user when an unexpected error occurred", async () => {
    spies.postgres.query
      .whenCalledWith(
        expect.objectContaining({
          text: expect.stringContaining("DELETE"),
        }),
      )
      .mockImplementationOnce(() => {
        return Promise.reject(new Error("Unexpected Error"));
      });
    const response = await uiUserArticlesClient.deleteUserArticle(paths["200-01"]);
    assert(response, {
      status: 200,
    });
  });

  test("should delete the article of the user", async () => {
    spies.s3.send.mockImplementationOnce(() => {
      return Promise.reject(new Error("Unexpected Error"));
    });
    const response = await uiUserArticlesClient.deleteUserArticle(paths["200-01"]);
    assert(response, {
      status: 200,
    });
  });
});
