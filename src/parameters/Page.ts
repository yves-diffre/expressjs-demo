import { Pagination } from "../schemas/Pagination";

export type Page = Pagination["page"];

export const Page = {
  name: "page",
  in: "query",
  schema: Pagination.properties.page,
} as const;
