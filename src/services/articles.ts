import type { Article } from "../schemas/Article";
import type { Pagination } from "../schemas/Pagination";
import { cache } from "../shared/cache";
import { exceptions } from "../shared/exceptions";
import { paginator as createPaginator } from "../shared/paginator";
import { postgres } from "../shared/postgres";
import { traces } from "../shared/traces";

const tracer = traces.getTracer("articles");

class ArticleNotFoundException extends exceptions.NotFoundException {
  constructor() {
    super("Article not found");
  }
}

const articlesCache = cache<Article>("articles", 900);

async function getArticles(parameters: Pick<Pagination, "page" | "pageSize"> & { search: string }) {
  return tracer.startActiveSpan("articles.getArticles", async (span) => {
    span.setAttributes({
      "parameters.page": parameters.page,
      "parameters.pageSize": parameters.pageSize,
      "parameters.search": parameters.search,
    });

    const paginator = createPaginator(parameters.page, parameters.pageSize);
    const [itemsResult, totalItemsResult] = await Promise.all([
      (() => {
        const query = parameters.search
          ? {
              orderBy: `GREATEST(similarity("articles"."name", $3), similarity(COALESCE("articles"."description", ''), $3)),`,
              values: [parameters.search],
              where: `AND ("articles"."name" % $3 OR "articles"."description" % $3)`,
            }
          : {
              orderBy: "",
              values: [],
              where: "",
            };
        return postgres.query<Article>({
          text: `
            SELECT
              "articles"."id",
              json_build_object(
                'id', "users"."id",
                'name', "users"."name",
                'slug', "users"."slug"
              ) AS "author",
              "articles"."dateModified",
              "articles"."datePublished",
              "articles"."description",
              "articles"."image",
              "articles"."name",
              "articles"."slug",
              "articles"."text"
            FROM
              "articles"
              JOIN "users" ON "articles"."authorId" = "users"."id"
            WHERE
              "articles"."status" = 'Published'
              ${query.where}
            ORDER BY
              ${query.orderBy}
              "articles"."datePublished" DESC,
              "articles"."id" DESC
            LIMIT
              $1
            OFFSET
              $2;
          `,
          values: [parameters.pageSize, paginator.getOffset(), ...query.values],
        });
      })(),
      (() => {
        const query = parameters.search
          ? {
              values: [parameters.search],
              where: `AND ("articles"."name" % $1 OR "articles"."description" % $1)`,
            }
          : {
              values: [],
              where: "",
            };
        return postgres.query<{
          totalItems: string;
        }>({
          text: `
            SELECT
              COUNT(*) AS "totalItems"
            FROM
              "articles"
            WHERE
              "articles"."status" = 'Published'
              ${query.where};
          `,
          values: [...query.values],
        });
      })(),
    ]);
    return {
      items: itemsResult.rows,
      ...paginator.getMeta(Number(totalItemsResult.rows[0]?.totalItems)),
    };
  });
}

async function getArticle(articleId: Article["id"]) {
  return tracer.startActiveSpan("articles.getArticle", async (span) => {
    span.setAttributes({
      "article.id": articleId,
    });

    const cachedArticle = await articlesCache.getValue(articleId);
    if (cachedArticle) {
      return cachedArticle;
    }

    const articleResult = await postgres.query<Article>({
      text: `
        SELECT
          "articles"."id",
          json_build_object(
            'id', "users"."id",
            'name', "users"."name",
            'slug', "users"."slug"
          ) AS "author",
          "articles"."dateModified",
          "articles"."datePublished",
          "articles"."description",
          "articles"."image",
          "articles"."name",
          "articles"."slug",
          "articles"."text"
        FROM
          "articles"
          JOIN "users" ON "articles"."authorId" = "users"."id"
        WHERE
          "articles"."id" = $1
          AND "articles"."status" = 'Published';
      `,
      values: [articleId],
    });
    const article = articleResult.rows[0];
    if (!article) {
      throw new ArticleNotFoundException();
    }

    return articlesCache.setValue(articleId, article);
  });
}

export const articlesService = {
  ArticleNotFoundException,
  articlesCache,
  getArticles,
  getArticle,
};
