import { describe, expect, test } from "@jest/globals";
import type { Response } from "supertest";
import { agent } from "../jest.agent";
import { serializers } from "../jest.serializers";
import { spies } from "../jest.spies";
import { apiArticlesClient } from "./api.articles.client";

agent.accept("application/json");

const paths = {
  "200-01": "6098d5f2-1cfc-444a-99a6-355b3c905a32",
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

  for (const spyInstance of [spies.logger.instance.emit]) {
    expect(serializers.spyInstance(spyInstance)).toMatchSnapshot();
  }
}

describe("GET /api/articles", () => {
  test("should not get the articles when the parameters are invalid", async () => {
    const response = await apiArticlesClient.getArticles({
      params: {
        page: 0,
        pageSize: 101,
      },
    });
    assert(response, {
      status: 422,
    });
  });

  test("should not get the articles when an unexpected error occurred", async () => {
    spies.postgres.query
      .whenCalledWith(
        expect.objectContaining({
          text: expect.stringContaining("articles"),
        }),
      )
      .mockImplementationOnce(() => {
        return Promise.reject(new Error("Unexpected Error"));
      });
    const response = await apiArticlesClient.getArticles();
    assert(response, {
      status: 500,
    });
  });

  test.each([
    {
      testName: "with default pagination",
    },
    {
      testName: "about “dummy”",
      search: "dummy",
    },
    {
      testName: "about “published”",
      search: "published",
    },
    {
      testName: "on page 2 with page size set to 1",
      page: 2,
      pageSize: 1,
    },
    {
      testName: "on page 5 with page size set to 1",
      page: 5,
      pageSize: 1,
    },
    {
      testName: "on page 10 with page size set to 1",
      page: 10,
      pageSize: 1,
    },
    {
      testName: "on page 2 with page size set to 10",
      page: 2,
      pageSize: 10,
    },
  ])("should get the articles $testName", async ({ testName, ...params }) => {
    const response = await apiArticlesClient.getArticles({
      params,
    });
    assert(response, {
      status: 200,
    });
  });
});

describe("GET /api/articles/{articleId}", () => {
  test("should not get the article when the URL is invalid", async () => {
    const response = await apiArticlesClient.getArticle(paths["422-02"]);
    assert(response, {
      status: 422,
    });
  });

  test("should not get the article when the URL is not found", async () => {
    const response = await apiArticlesClient.getArticle(paths["404-01"]);
    assert(response, {
      status: 404,
    });
  });

  test("should not get the article when an unexpected error occurred", async () => {
    spies.postgres.query
      .whenCalledWith(
        expect.objectContaining({
          text: expect.stringContaining("articles"),
        }),
      )
      .mockImplementationOnce(() => {
        return Promise.reject(new Error("Unexpected Error"));
      });
    spies.redis.get.whenCalledWith(expect.stringContaining("articles")).mockImplementationOnce(() => {
      return Promise.reject(new Error("Unexpected Error"));
    });
    const response = await apiArticlesClient.getArticle(paths["200-01"]);
    assert(response, {
      status: 500,
    });
  });

  test("should get the article", async () => {
    spies.redis.setEx.mockImplementationOnce(() => {
      return Promise.reject(new Error("Unexpected Error"));
    });
    const response = await apiArticlesClient.getArticle(paths["200-01"]);
    assert(response, {
      status: 200,
    });
  });
});
