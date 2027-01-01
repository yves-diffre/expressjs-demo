export type Health = {
  status: "error" | "ok";
};

/* istanbul ignore next */
export const Health = {
  additionalProperties: false,
  properties: {
    status: {
      enum: ["error", "ok"],
      type: "string",
    },
  },
  required: ["status"],
  type: "object",
} as const;
