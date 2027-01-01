import { Article } from "./Article";

export type UserArticle = {
  id: Article["id"];
  dateCreated: Date;
  dateModified?: Article["dateModified"];
  datePublished?: Article["datePublished"];
  description: Article["description"];
  image: Article["image"];
  name: Article["name"];
  slug: Article["slug"];
  status: "Draft" | "Published";
  text: Article["text"];
};

export const UserArticle = {
  additionalProperties: false,
  properties: {
    id: Article.properties.id,
    dateCreated: {
      format: "date-time",
      type: "string",
    },
    dateModified: Article.properties.dateModified,
    datePublished: Article.properties.datePublished,
    description: Article.properties.description,
    image: Article.properties.image,
    name: Article.properties.name,
    slug: Article.properties.slug,
    status: {
      enum: ["Draft", "Published"],
      type: "string",
    },
    text: Article.properties.text,
  },
  required: ["id", "dateCreated", "description", "image", "name", "slug", "status", "text"],
  type: "object",
} as const;
