import { Article } from "../schemas/Article";

export type ArticleId = Article["id"];

export const ArticleId = {
  name: "articleId",
  in: "path",
  required: true,
  schema: Article.properties.id,
} as const;
