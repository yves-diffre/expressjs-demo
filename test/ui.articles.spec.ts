import { describe, expect, test } from "@jest/globals";
import type { Response } from "supertest";
import { serializers } from "../jest.serializers";
import { spies } from "../jest.spies";
import { uiArticlesClient } from "./ui.articles.client";

const paths = {
  "200-01": "published-article--6098d5f2-1cfc-444a-99a6-355b3c905a32",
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

  for (const spyInstance of [spies.logger.instance.emit]) {
    expect(serializers.spyInstance(spyInstance)).toMatchSnapshot();
  }
}

describe("GET /articles", () => {
  test("should not render the “articles” page when the parameters are invalid", async () => {
    const response = await uiArticlesClient.renderArticlesPage({
      params: {
        page: 0,
        pageSize: 101,
      },
    });
    assert(response, {
      status: 422,
    });
  });

  test("should not render the “articles” page when an unexpected error occurred", async () => {
    spies.postgres.query
      .whenCalledWith(
        expect.objectContaining({
          text: expect.stringContaining("articles"),
        }),
      )
      .mockImplementationOnce(() => {
        return Promise.reject(new Error("Unexpected Error"));
      });
    const response = await uiArticlesClient.renderArticlesPage();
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
  ])("should render the “articles” page $testName", async ({ testName, ...params }) => {
    const response = await uiArticlesClient.renderArticlesPage({
      params,
    });
    assert(response, {
      status: 200,
    });
  });
});

describe("GET /articles/{articleSlug}--{articleId}", () => {
  test("should not render the “article” page when the URL is invalid", async () => {
    const response = await uiArticlesClient.renderArticlePage(paths["422-02"]);
    assert(response, {
      status: 422,
    });
  });

  test("should not render the “article” page when the URL is not found", async () => {
    const response = await uiArticlesClient.renderArticlePage(paths["404-01"]);
    assert(response, {
      status: 404,
    });
  });

  test("should not render the “article” page when an unexpected error occurred", async () => {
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
    const response = await uiArticlesClient.renderArticlePage(paths["200-01"]);
    assert(response, {
      status: 500,
    });
  });

  test("should render the “article” page", async () => {
    spies.redis.setEx.mockImplementationOnce(() => {
      return Promise.reject(new Error("Unexpected Error"));
    });
    const response = await uiArticlesClient.renderArticlePage(paths["200-01"]);
    assert(response, {
      status: 200,
    });
  });

  test("should redirect to the “article” page when the URL has been moved", async () => {
    const response = await uiArticlesClient.renderArticlePage(`old-${paths["200-01"]}`);
    assert(response, {
      status: 301,
    });
  });
});
