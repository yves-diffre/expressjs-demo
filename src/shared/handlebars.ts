import { ExpressHandlebars } from "express-handlebars";
import type Handlebars from "handlebars";
import { dompurify } from "./dompurify";

export const handlebars = new ExpressHandlebars({
  defaultLayout: false,
  extname: "hbs",
  helpers: {
    coalesce: (a: unknown, b: unknown) => {
      return a ?? b;
    },
    concat: (separator: string, ...args: unknown[]) => {
      return args.slice(0, -1).join(separator);
    },
    equal: (a: unknown, b: unknown) => {
      return a === b;
    },
    getTime: (date: Date | string) => {
      return new Date(date).getTime();
    },
    hash: (options: Handlebars.HelperOptions) => {
      return options.hash;
    },
    join: (separator: string, args: unknown[]) => {
      return args.join(separator);
    },
    normalize: (value: unknown) => {
      return typeof value === "string" ? value.replace(/\r\n/g, "\r") : value;
    },
    paginate: (page: number, pageSize: number, totalPages: number, options: Handlebars.HelperOptions) => {
      const totalBoundaries = 1;
      const totalSiblings = 1;
      const item = (page: number) => {
        const url = new URL(options.data.root.url, "http://localhost");
        url.searchParams.set("page", String(page));
        url.searchParams.set("pageSize", String(pageSize));

        if (page === 1) {
          url.searchParams.delete("page");
        }

        if (!pageSize) {
          url.searchParams.delete("pageSize");
        }

        return {
          href: `${url.pathname}${url.search}`,
          page,
        };
      };
      const range = (start: number, end: number) => {
        const items = {
          length: end - start + 1,
        };
        return Array.from(items, (_, i) => {
          return item(start + i);
        });
      };
      const siblingsStart = Math.max(
        Math.min(page - totalSiblings, totalPages - totalBoundaries - totalSiblings * 2 - 1),
        totalBoundaries + 2,
      );
      const siblingsEnd = Math.min(
        Math.max(page + totalSiblings, totalBoundaries + totalSiblings * 2 + 2),
        totalPages - totalBoundaries - 1,
      );
      return options.fn({
        items: [
          ...range(1, Math.min(totalBoundaries, totalPages)),
          ...(siblingsStart > totalBoundaries + 2
            ? ["…"]
            : totalBoundaries + 1 < totalPages - totalBoundaries
              ? [item(totalBoundaries + 1)]
              : []),
          ...range(siblingsStart, siblingsEnd),
          ...(siblingsEnd < totalPages - totalBoundaries - 1
            ? ["…"]
            : totalPages - totalBoundaries > totalBoundaries
              ? [item(totalPages - totalBoundaries)]
              : []),
          ...range(Math.max(totalPages - totalBoundaries + 1, totalBoundaries + 1), totalPages),
        ],
        next: page < totalPages ? item(page + 1) : undefined,
        previous: page > 1 ? item(page - 1) : undefined,
      });
    },
    resolve: (path: string) => {
      return `/${path}`;
    },
    sanitize: (dirty: string) => {
      return dompurify.sanitize(dirty);
    },
    startsWith: (a: string, b: string) => {
      return a.startsWith(b);
    },
    t: (key: string, options: Handlebars.HelperOptions) => {
      return options.data.root.t(key, options.hash);
    },
    ternary: (condition: unknown, a: unknown, b: unknown) => {
      return condition ? a : b;
    },
    toISOString: (date: Date | string) => {
      return new Date(date).toISOString();
    },
  },
});
