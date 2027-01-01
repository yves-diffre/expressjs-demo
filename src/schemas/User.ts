export type User = {
  id: string;
  email: string;
  name: string;
  slug: string;
};

export const User = {
  additionalProperties: false,
  properties: {
    id: {
      format: "uuid",
      type: "string",
    },
    email: {
      format: "email",
      transform: ["toLowerCase"],
      type: "string",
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
  },
  required: ["id", "email", "name", "slug"],
  type: "object",
} as const;
