import { agent } from "../jest.agent";
import type { Page } from "../src/parameters/Page";
import type { PageSize } from "../src/parameters/PageSize";
import type { Search } from "../src/parameters/Search";

async function renderArticlesPage(options?: {
  params?: Partial<{
    page: Page;
    pageSize: PageSize;
    search: Search;
  }>;
}) {
  return agent.fetch("/articles", {
    method: "GET",
    params: options?.params,
  });
}

async function renderArticlePage(path: string) {
  return agent.fetch(`/articles/${path}`, {
    method: "GET",
  });
}

export const uiArticlesClient = {
  renderArticlesPage,
  renderArticlePage,
};
