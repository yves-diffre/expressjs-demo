export type Problem = {
  code: string;
  detail: string;
  errors?: {
    detail: string;
    parameter?: string;
    pointer?: string;
  }[];
  instance: string;
  status: number;
  title: string;
  type: string;
};

/* istanbul ignore next */
export const Problem = {
  additionalProperties: false,
  properties: {
    code: {
      minLength: 1,
      transform: ["trim"],
      type: "string",
    },
    detail: {
      minLength: 1,
      transform: ["trim"],
      type: "string",
    },
    errors: {
      items: {
        additionalProperties: false,
        properties: {
          detail: {
            minLength: 1,
            transform: ["trim"],
            type: "string",
          },
          parameter: {
            minLength: 1,
            transform: ["trim"],
            type: "string",
          },
          pointer: {
            minLength: 1,
            transform: ["trim"],
            type: "string",
          },
        },
        required: ["detail"],
        type: "object",
      },
      type: "array",
    },
    instance: {
      minLength: 1,
      transform: ["trim"],
      type: "string",
    },
    status: {
      type: "integer",
    },
    title: {
      minLength: 1,
      transform: ["trim"],
      type: "string",
    },
    type: {
      format: "uri",
      type: "string",
    },
  },
  required: ["code", "detail", "instance", "status", "title", "type"],
  type: "object",
} as const;
