import { UserArticle } from "../schemas/UserArticle";

export type UserArticleId = UserArticle["id"];

export const UserArticleId = {
  name: "userArticleId",
  in: "path",
  required: true,
  schema: UserArticle.properties.id,
} as const;
