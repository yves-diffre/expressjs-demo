import { UserArticle } from "../schemas/UserArticle";

export type UserArticleSlug = UserArticle["slug"];

export const UserArticleSlug = {
  name: "userArticleSlug",
  in: "path",
  required: true,
  schema: UserArticle.properties.slug,
} as const;
