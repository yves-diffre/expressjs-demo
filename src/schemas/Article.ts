import { User } from "./User";

export type Article = {
  id: string;
  author: Pick<User, "id" | "name" | "slug">;
  dateModified?: Date;
  datePublished: Date;
  description: string;
  image: string;
  name: string;
  slug: string;
  text: string;
};

export const Article = {
  additionalProperties: false,
  properties: {
    id: {
      format: "uuid",
      type: "string",
    },
    author: {
      additionalProperties: false,
      properties: {
        id: User.properties.id,
        name: User.properties.name,
        slug: User.properties.slug,
      },
      required: ["id", "name", "slug"],
      type: "object",
    },
    dateModified: {
      format: "date-time",
      type: "string",
    },
    datePublished: {
      format: "date-time",
      type: "string",
    },
    description: {
      maxLength: 250,
      minLength: 1,
      transform: ["trim"],
      type: "string",
    },
    image: {
      format: "uri",
      type: "string",
      "x-contentLength": 2097152,
      "x-contentTypes": ["image/avif", "image/gif", "image/jpeg", "image/png", "image/webp"],
    },
    name: {
      maxLength: 100,
      minLength: 1,
      transform: ["trim"],
      type: "string",
    },
    slug: {
      maxLength: 100,
      minLength: 1,
      transform: ["trim"],
      type: "string",
    },
    text: {
      maxLength: 5000,
      minLength: 1,
      transform: ["trim"],
      type: "string",
    },
  },
  required: ["id", "author", "datePublished", "description", "image", "name", "slug", "text"],
  type: "object",
} as const;
