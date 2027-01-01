import { agent } from "../jest.agent";
import type { Page } from "../src/parameters/Page";
import type { PageSize } from "../src/parameters/PageSize";
import type { Search } from "../src/parameters/Search";

async function getArticles(options?: {
  params?: Partial<{
    page: Page;
    pageSize: PageSize;
    search: Search;
  }>;
}) {
  return agent.fetch("/api/articles", {
    method: "GET",
    params: options?.params,
  });
}

async function getArticle(path: string) {
  return agent.fetch(`/api/articles/${path}`, {
    method: "GET",
  });
}

export const apiArticlesClient = {
  getArticles,
  getArticle,
};
