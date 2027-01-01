export type CsrfToken = {
  csrfToken: string;
};

/* istanbul ignore next */
export const CsrfToken = {
  additionalProperties: false,
  properties: {
    csrfToken: {
      minLength: 1,
      transform: ["trim"],
      type: "string",
    },
  },
  required: ["csrfToken"],
  type: "object",
} as const;
