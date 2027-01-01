import fs from "node:fs";
import { beforeAll, describe, expect, test } from "@jest/globals";
import type { Response } from "supertest";
import { agent } from "../jest.agent";
import { serializers } from "../jest.serializers";
import { spies } from "../jest.spies";
import { apiAuthClient } from "./api.auth.client";
import { apiHelpers } from "./api.helpers";
import { apiUserArticlesClient } from "./api.userArticles.client";

agent.accept("application/json");

const accessTokens = {
  "200-01": "",
  "401-01": apiHelpers.issueAccessToken("7de2964c-6316-4549-963e-72ef1a5f163b"),
};
const paths = {
  "200-01": "",
  "404-01": "7de2964c-6316-4549-963e-72ef1a5f163b",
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

  const snapshot = serializers.json(response);
  expect(snapshot).toMatchSnapshot();

  for (const spyInstance of [spies.logger.instance.emit, spies.s3.send]) {
    expect(serializers.spyInstance(spyInstance)).toMatchSnapshot();
  }
}

function capturePath(response: Response) {
  const location = response.headers.location as string;
  return location.replace("/api/user/articles/", "");
}

beforeAll(async () => {
  const signInResponse = await apiAuthClient.signIn();
  accessTokens["200-01"] = signInResponse.body.accessToken;
  const response = await apiUserArticlesClient.createUserArticle({
    headers: {
      Authorization: `bearer ${accessTokens["200-01"]}`,
    },
  });
  paths["200-01"] = capturePath(response);
});

describe("GET /api/user/articles", () => {
  test("should not get the articles of the user when the user is unauthenticated", async () => {
    await apiAuthClient.signOut();
    const response = await apiUserArticlesClient.getUserArticles({
      headers: {
        Authorization: `bearer ${accessTokens["401-01"]}`,
      },
    });
    assert(response, {
      status: 401,
    });
    await apiAuthClient.signIn();
  });

  test("should not get the articles of the user when the parameters are invalid", async () => {
    const response = await apiUserArticlesClient.getUserArticles({
      headers: {
        Authorization: `bearer ${accessTokens["200-01"]}`,
      },
      params: {
        page: 0,
        pageSize: 101,
      },
    });
    assert(response, {
      status: 422,
    });
  });

  test("should not get the articles of the user when an unexpected error occurred", async () => {
    spies.postgres.query
      .whenCalledWith(
        expect.objectContaining({
          text: expect.stringContaining("articles"),
        }),
      )
      .mockImplementationOnce(() => {
        return Promise.reject(new Error("Unexpected Error"));
      });
    const response = await apiUserArticlesClient.getUserArticles({
      headers: {
        Authorization: `bearer ${accessTokens["200-01"]}`,
      },
    });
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
  ])("should get the articles of the user $testName", async ({ testName, ...params }) => {
    const response = await apiUserArticlesClient.getUserArticles({
      headers: {
        Authorization: `bearer ${accessTokens["200-01"]}`,
      },
      params,
    });
    assert(response, {
      status: 200,
    });
  });
});

describe("POST /api/user/articles", () => {
  test("should not create an article of the user when the user is unauthenticated", async () => {
    await apiAuthClient.signOut();
    const response = await apiUserArticlesClient.createUserArticle({
      headers: {
        Authorization: `bearer ${accessTokens["401-01"]}`,
      },
    });
    assert(response, {
      status: 401,
    });
    await apiAuthClient.signIn();
  });

  test("should not create an article of the user when the body is empty", async () => {
    const response = await apiUserArticlesClient.createUserArticle({
      headers: {
        Authorization: `bearer ${accessTokens["200-01"]}`,
      },
      multipart: null,
    });
    assert(response, {
      status: 400,
    });
  });

  test("should not create an article of the user when the body is invalid", async () => {
    const response = await apiUserArticlesClient.createUserArticle({
      headers: {
        Authorization: `bearer ${accessTokens["200-01"]}`,
      },
      multipart: {
        description: "",
        image: undefined,
        name: "",
        status: undefined,
        text: "",
      },
    });
    assert(response, {
      status: 422,
    });
  });

  test("should not create an article of the user when the image is missing", async () => {
    const response = await apiUserArticlesClient.createUserArticle({
      headers: {
        Authorization: `bearer ${accessTokens["200-01"]}`,
      },
      multipart: {
        image: undefined,
      },
    });
    assert(response, {
      status: 422,
    });
  });

  test("should not create an article of the user when the image type is unauthorized", async () => {
    const response = await apiUserArticlesClient.createUserArticle({
      headers: {
        Authorization: `bearer ${accessTokens["200-01"]}`,
      },
      multipart: {
        image: fs.createReadStream("fixtures/unknown"),
      },
    });
    assert(response, {
      status: 422,
    });
  });

  test("should not create an article of the user when the upload failed", async () => {
    spies.s3.send.mockImplementationOnce(() => {
      return Promise.reject(new Error("Unexpected Error"));
    });
    const response = await apiUserArticlesClient.createUserArticle({
      headers: {
        Authorization: `bearer ${accessTokens["200-01"]}`,
      },
    });
    assert(response, {
      status: 500,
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
    const response = await apiUserArticlesClient.createUserArticle({
      headers: {
        Authorization: `bearer ${accessTokens["200-01"]}`,
      },
    });
    assert(response, {
      status: 500,
    });
  });

  test("should create an article of the user", async () => {
    const response = await apiUserArticlesClient.createUserArticle({
      headers: {
        Authorization: `bearer ${accessTokens["200-01"]}`,
      },
    });
    assert(response, {
      status: 201,
    });

    await apiUserArticlesClient.deleteUserArticle(capturePath(response), {
      headers: {
        Authorization: `bearer ${accessTokens["200-01"]}`,
      },
    });
  });
});

describe("GET /api/user/articles/{userArticleId}", () => {
  test("should not get the article of the user when the user is unauthenticated", async () => {
    await apiAuthClient.signOut();
    const response = await apiUserArticlesClient.getUserArticle(paths["200-01"], {
      headers: {
        Authorization: `bearer ${accessTokens["401-01"]}`,
      },
    });
    assert(response, {
      status: 401,
    });
    await apiAuthClient.signIn();
  });

  test("should not get the article of the user when the URL is invalid", async () => {
    const response = await apiUserArticlesClient.getUserArticle(paths["422-02"], {
      headers: {
        Authorization: `bearer ${accessTokens["200-01"]}`,
      },
    });
    assert(response, {
      status: 422,
    });
  });

  test("should not get the article of the user when the URL is not found", async () => {
    const response = await apiUserArticlesClient.getUserArticle(paths["404-01"], {
      headers: {
        Authorization: `bearer ${accessTokens["200-01"]}`,
      },
    });
    assert(response, {
      status: 404,
    });
  });

  test("should not get the article of the user when an unexpected error occurred", async () => {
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
    const response = await apiUserArticlesClient.getUserArticle(paths["200-01"], {
      headers: {
        Authorization: `bearer ${accessTokens["200-01"]}`,
      },
    });
    assert(response, {
      status: 500,
    });
  });

  test("should get the article of the user", async () => {
    const response = await apiUserArticlesClient.getUserArticle(paths["200-01"], {
      headers: {
        Authorization: `bearer ${accessTokens["200-01"]}`,
      },
    });
    assert(response, {
      status: 200,
    });
  });
});

describe("PATCH /api/user/articles/{userArticleId}", () => {
  test("should not update the article of the user when the user is unauthenticated", async () => {
    await apiAuthClient.signOut();
    const response = await apiUserArticlesClient.updateUserArticle(paths["200-01"], {
      headers: {
        Authorization: `bearer ${accessTokens["401-01"]}`,
      },
    });
    assert(response, {
      status: 401,
    });
    await apiAuthClient.signIn();
  });

  test("should not update the article of the user when the URL is invalid", async () => {
    const response = await apiUserArticlesClient.updateUserArticle(paths["422-02"], {
      headers: {
        Authorization: `bearer ${accessTokens["200-01"]}`,
      },
    });
    assert(response, {
      status: 422,
    });
  });

  test("should not update the article of the user when the URL is not found", async () => {
    const response = await apiUserArticlesClient.updateUserArticle(paths["404-01"], {
      headers: {
        Authorization: `bearer ${accessTokens["200-01"]}`,
      },
    });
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
    const response = await apiUserArticlesClient.updateUserArticle(paths["200-01"], {
      headers: {
        Authorization: `bearer ${accessTokens["200-01"]}`,
      },
    });
    assert(response, {
      status: 404,
    });
  });

  test("should not update the article of the user when the body is empty", async () => {
    const response = await apiUserArticlesClient.updateUserArticle(paths["200-01"], {
      headers: {
        Authorization: `bearer ${accessTokens["200-01"]}`,
      },
      multipart: null,
    });
    assert(response, {
      status: 400,
    });
  });

  test("should not update the article of the user when the body is invalid", async () => {
    const response = await apiUserArticlesClient.updateUserArticle(paths["200-01"], {
      headers: {
        Authorization: `bearer ${accessTokens["200-01"]}`,
      },
      multipart: {
        description: "",
        image: undefined,
        name: "",
        status: undefined,
        text: "",
      },
    });
    assert(response, {
      status: 422,
    });
  });

  test("should update the article of the user when the image is missing", async () => {
    const response = await apiUserArticlesClient.updateUserArticle(paths["200-01"], {
      headers: {
        Authorization: `bearer ${accessTokens["200-01"]}`,
      },
      multipart: {
        image: undefined,
      },
    });
    assert(response, {
      status: 204,
    });
  });

  test("should not update the article of the user when the image type is unauthorized", async () => {
    const response = await apiUserArticlesClient.updateUserArticle(paths["200-01"], {
      headers: {
        Authorization: `bearer ${accessTokens["200-01"]}`,
      },
      multipart: {
        image: fs.createReadStream("fixtures/unknown"),
      },
    });
    assert(response, {
      status: 422,
    });
  });

  test("should not update the article of the user when the upload failed", async () => {
    spies.s3.send.mockImplementationOnce(() => {
      return Promise.reject(new Error("Unexpected Error"));
    });
    const response = await apiUserArticlesClient.updateUserArticle(paths["200-01"], {
      headers: {
        Authorization: `bearer ${accessTokens["200-01"]}`,
      },
    });
    assert(response, {
      status: 500,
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
    const response = await apiUserArticlesClient.updateUserArticle(paths["200-01"], {
      headers: {
        Authorization: `bearer ${accessTokens["200-01"]}`,
      },
      multipart: {
        image: undefined,
      },
    });
    assert(response, {
      status: 500,
    });
  });

  test("should update the article of the user", async () => {
    spies.redis.del.whenCalledWith(expect.stringContaining("articles")).mockImplementationOnce(() => {
      return Promise.reject(new Error("Unexpected Error"));
    });
    const response = await apiUserArticlesClient.updateUserArticle(paths["200-01"], {
      headers: {
        Authorization: `bearer ${accessTokens["200-01"]}`,
      },
    });
    assert(response, {
      status: 204,
    });
  });
});

describe("DELETE /api/user/articles/{userArticleId}", () => {
  test("should not delete the article of the user when the user is unauthenticated", async () => {
    await apiAuthClient.signOut();
    const response = await apiUserArticlesClient.deleteUserArticle(paths["200-01"], {
      headers: {
        Authorization: `bearer ${accessTokens["401-01"]}`,
      },
    });
    assert(response, {
      status: 401,
    });
    await apiAuthClient.signIn();
  });

  test("should not delete the article of the user when the URL is invalid", async () => {
    const response = await apiUserArticlesClient.deleteUserArticle(paths["422-02"], {
      headers: {
        Authorization: `bearer ${accessTokens["200-01"]}`,
      },
    });
    assert(response, {
      status: 422,
    });
  });

  test("should not delete the article of the user when the URL is not found", async () => {
    const response = await apiUserArticlesClient.deleteUserArticle(paths["404-01"], {
      headers: {
        Authorization: `bearer ${accessTokens["200-01"]}`,
      },
    });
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
    const response = await apiUserArticlesClient.deleteUserArticle(paths["200-01"], {
      headers: {
        Authorization: `bearer ${accessTokens["200-01"]}`,
      },
    });
    assert(response, {
      status: 404,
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
    const response = await apiUserArticlesClient.deleteUserArticle(paths["200-01"], {
      headers: {
        Authorization: `bearer ${accessTokens["200-01"]}`,
      },
    });
    assert(response, {
      status: 500,
    });
  });

  test("should delete the article of the user", async () => {
    spies.s3.send.mockImplementationOnce(() => {
      return Promise.reject(new Error("Unexpected Error"));
    });
    const response = await apiUserArticlesClient.deleteUserArticle(paths["200-01"], {
      headers: {
        Authorization: `bearer ${accessTokens["200-01"]}`,
      },
    });
    assert(response, {
      status: 204,
    });
  });
});
