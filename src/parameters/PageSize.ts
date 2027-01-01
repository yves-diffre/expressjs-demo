import { Pagination } from "../schemas/Pagination";

export type PageSize = Pagination["pageSize"];

export const PageSize = {
  name: "pageSize",
  in: "query",
  schema: Pagination.properties.pageSize,
} as const;
