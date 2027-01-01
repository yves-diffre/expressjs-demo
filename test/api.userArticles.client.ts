import fs from "node:fs";
import { agent } from "../jest.agent";
import type { Page } from "../src/parameters/Page";
import type { PageSize } from "../src/parameters/PageSize";
import type { CreateUserArticleDto } from "../src/schemas/CreateUserArticleDto";
import type { UpdateUserArticleDto } from "../src/schemas/UpdateUserArticleDto";

async function getUserArticles(options?: {
  headers?: Partial<{
    Authorization: string;
  }>;
  params?: Partial<{
    page: Page;
    pageSize: PageSize;
  }>;
}) {
  return agent.fetch("/api/user/articles", {
    headers: options?.headers,
    method: "GET",
    params: options?.params,
  });
}

async function createUserArticle(options?: {
  headers?: Partial<{
    Authorization: string;
  }>;
  multipart?: Partial<
    Omit<CreateUserArticleDto, "image"> & {
      image: fs.ReadStream;
    }
  > | null;
}) {
  return agent.fetch("/api/user/articles", {
    headers: options?.headers,
    method: "POST",
    multipart:
      options?.multipart === null
        ? undefined
        : {
            description: "Lorem ipsum dolor.",
            image: fs.createReadStream("fixtures/poster.jpg"),
            name: "Test (API)",
            status: "Draft",
            text: "Lorem ipsum dolor sit amet consectetur.",
            ...options?.multipart,
          },
  });
}

async function getUserArticle(
  path: string,
  options?: {
    headers?: Partial<{
      Authorization: string;
    }>;
  },
) {
  return agent.fetch(`/api/user/articles/${path}`, {
    headers: options?.headers,
    method: "GET",
  });
}

async function updateUserArticle(
  path: string,
  options?: {
    headers?: Partial<{
      Authorization: string;
    }>;
    multipart?: Partial<
      Omit<UpdateUserArticleDto, "image"> & {
        image: fs.ReadStream;
      }
    > | null;
  },
) {
  return agent.fetch(`/api/user/articles/${path}`, {
    headers: options?.headers,
    method: "PATCH",
    multipart:
      options?.multipart === null
        ? undefined
        : {
            description: "Updated lorem ipsum dolor.",
            image: fs.createReadStream("fixtures/updated-poster.jpg"),
            name: "Updated test (API)",
            status: "Published",
            text: "Updated lorem ipsum dolor sit amet consectetur.",
            ...options?.multipart,
          },
  });
}

async function deleteUserArticle(
  path: string,
  options?: {
    headers?: Partial<{
      Authorization: string;
    }>;
  },
) {
  return agent.fetch(`/api/user/articles/${path}`, {
    headers: options?.headers,
    method: "DELETE",
  });
}

export const apiUserArticlesClient = {
  getUserArticles,
  createUserArticle,
  getUserArticle,
  updateUserArticle,
  deleteUserArticle,
};
