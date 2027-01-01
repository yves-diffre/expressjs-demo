import { UserArticle } from "./UserArticle";

export type UpdateUserArticleDto = {
  description?: UserArticle["description"];
  image?: Express.File;
  name?: UserArticle["name"];
  status?: UserArticle["status"];
  text?: UserArticle["text"];
};

export const UpdateUserArticleDto = {
  additionalProperties: false,
  properties: {
    description: UserArticle.properties.description,
    image: {
      ...UserArticle.properties.image,
      format: undefined,
      type: "object",
    },
    name: UserArticle.properties.name,
    status: UserArticle.properties.status,
    text: UserArticle.properties.text,
  },
  type: "object",
} as const;
