export type Pagination = {
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
};

export const Pagination = {
  additionalProperties: false,
  properties: {
    page: {
      default: 1,
      minimum: 1,
      type: "integer",
    },
    pageSize: {
      default: 10,
      maximum: 100,
      minimum: 1,
      type: "integer",
    },
    totalItems: {
      minimum: 0,
      type: "integer",
    },
    totalPages: {
      minimum: 0,
      type: "integer",
    },
  },
  required: ["page", "pageSize", "totalItems", "totalPages"],
  type: "object",
} as const;
