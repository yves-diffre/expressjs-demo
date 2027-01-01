export type Search = string;

export const Search = {
  name: "search",
  in: "query",
  schema: {
    type: "string",
  },
} as const;
