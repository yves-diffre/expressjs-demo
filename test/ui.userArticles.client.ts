import fs from "node:fs";
import { agent } from "../jest.agent";
import type { Page } from "../src/parameters/Page";
import type { PageSize } from "../src/parameters/PageSize";
import type { CreateUserArticleDto } from "../src/schemas/CreateUserArticleDto";
import type { UpdateUserArticleDto } from "../src/schemas/UpdateUserArticleDto";
import { uiHelpers } from "./ui.helpers";

async function renderUserArticlesPage(options?: {
  params?: Partial<{
    page: Page;
    pageSize: PageSize;
  }>;
}) {
  return agent.fetch("/user/articles", {
    method: "GET",
    params: options?.params,
  });
}

async function renderCreateUserArticlePage() {
  return agent.fetch("/user/articles/create", {
    method: "GET",
  });
}

async function createUserArticle(options?: {
  multipart?: Partial<
    Omit<CreateUserArticleDto, "image"> & {
      image: fs.ReadStream;
      "X-CSRF-Token": string;
    }
  > | null;
}) {
  const csrfToken = await uiHelpers.getCsrfToken();
  return agent.fetch("/user/articles/create", {
    method: "POST",
    multipart:
      options?.multipart === null
        ? undefined
        : {
            "X-CSRF-Token": csrfToken,
            name: "Test (UI)",
            description: "Lorem ipsum dolor.",
            status: "Draft",
            text: "Lorem ipsum dolor sit amet consectetur.",
            image: fs.createReadStream("fixtures/poster.jpg"),
            ...options?.multipart,
          },
    redirects: 1,
  });
}

async function renderUserArticlePage(path: string) {
  return agent.fetch(`/user/articles/${path}`, {
    method: "GET",
  });
}

async function updateUserArticle(
  path: string,
  options?: {
    multipart?: Partial<
      Omit<UpdateUserArticleDto, "image"> & {
        image: fs.ReadStream;
        "X-CSRF-Token": string;
      }
    > | null;
  },
) {
  const csrfToken = await uiHelpers.getCsrfToken();
  return agent.fetch(`/user/articles/${path}/update`, {
    method: "POST",
    multipart:
      options?.multipart === null
        ? undefined
        : {
            "X-CSRF-Token": csrfToken,
            name: "Updated test (UI)",
            description: "Updated lorem ipsum dolor.",
            status: "Published",
            text: "Updated lorem ipsum dolor sit amet consectetur.",
            image: fs.createReadStream("fixtures/updated-poster.jpg"),
            ...options?.multipart,
          },
    redirects: 1,
  });
}

async function deleteUserArticle(
  path: string,
  options?: {
    data?: Partial<{
      "X-CSRF-Token": string;
    }> | null;
  },
) {
  const csrfToken = await uiHelpers.getCsrfToken();
  return agent.fetch(`/user/articles/${path}/delete`, {
    data:
      options?.data === null
        ? undefined
        : {
            "X-CSRF-Token": csrfToken,
            ...options?.data,
          },
    method: "POST",
    redirects: 1,
  });
}

export const uiUserArticlesClient = {
  renderUserArticlesPage,
  renderCreateUserArticlePage,
  createUserArticle,
  renderUserArticlePage,
  updateUserArticle,
  deleteUserArticle,
};
