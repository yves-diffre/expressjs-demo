import { Article } from "../schemas/Article";

export type ArticleSlug = Article["slug"];

export const ArticleSlug = {
  name: "articleSlug",
  in: "path",
  required: true,
  schema: Article.properties.slug,
} as const;
