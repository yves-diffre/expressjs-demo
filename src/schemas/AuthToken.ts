export type AuthToken = {
  accessToken: string;
};

/* istanbul ignore next */
export const AuthToken = {
  additionalProperties: false,
  properties: {
    accessToken: {
      minLength: 1,
      transform: ["trim"],
      type: "string",
    },
  },
  required: ["accessToken"],
  type: "object",
} as const;
