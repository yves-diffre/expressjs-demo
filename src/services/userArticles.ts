import S3 from "@aws-sdk/client-s3";
import type { CreateUserArticleDto } from "../schemas/CreateUserArticleDto";
import type { Pagination } from "../schemas/Pagination";
import type { UpdateUserArticleDto } from "../schemas/UpdateUserArticleDto";
import type { User } from "../schemas/User";
import type { UserArticle } from "../schemas/UserArticle";
import { cache } from "../shared/cache";
import { env } from "../shared/env";
import { exceptions } from "../shared/exceptions";
import { logger } from "../shared/logger";
import { paginator as createPaginator } from "../shared/paginator";
import { postgres } from "../shared/postgres";
import { s3 } from "../shared/s3";
import { traces } from "../shared/traces";
import { articlesService } from "./articles";

const tracer = traces.getTracer("userArticles");

class UserArticleNotFoundException extends exceptions.NotFoundException {
  constructor() {
    super("User article not found");
  }
}

const userArticlesCache = cache<UserArticle>("userArticles", 900);

async function getUserArticles(userId: User["id"], parameters: Pick<Pagination, "page" | "pageSize">) {
  return tracer.startActiveSpan("userArticles.getUserArticles", async (span) => {
    span.setAttributes({
      "user.id": userId,
      "parameters.page": parameters.page,
      "parameters.pageSize": parameters.pageSize,
    });

    const paginator = createPaginator(parameters.page, parameters.pageSize);
    const [itemsResult, totalItemsResult] = await Promise.all([
      postgres.query<UserArticle>({
        text: `
          SELECT
            "articles"."id",
            "articles"."dateCreated",
            "articles"."dateModified",
            "articles"."datePublished",
            "articles"."description",
            "articles"."image",
            "articles"."name",
            "articles"."slug",
            "articles"."status",
            "articles"."text"
          FROM
            "articles"
          WHERE
            "articles"."authorId" = $1
          ORDER BY
            "articles"."dateCreated" DESC,
            "articles"."id" DESC
          LIMIT
            $2
          OFFSET
            $3;
        `,
        values: [userId, parameters.pageSize, paginator.getOffset()],
      }),
      postgres.query<{
        totalItems: string;
      }>({
        text: `
          SELECT
            COUNT(*) AS "totalItems"
          FROM
            "articles"
          WHERE
            "articles"."authorId" = $1;
        `,
        values: [userId],
      }),
    ]);
    return {
      items: itemsResult.rows,
      ...paginator.getMeta(Number(totalItemsResult.rows[0]?.totalItems)),
    };
  });
}

async function createUserArticle(userId: User["id"], dto: CreateUserArticleDto) {
  return tracer.startActiveSpan("userArticles.createUserArticle", async (span) => {
    span.setAttributes({
      "user.id": userId,
    });

    const userArticleResult = await postgres.query<Pick<UserArticle, "id" | "slug">>({
      text: `
        INSERT INTO
          "articles" (
            "authorId",
            "description",
            "image",
            "name",
            "status",
            "text"
          )
        VALUES
          ($1, $2, $3, $4, $5, $6)
        RETURNING
          "articles"."id",
          "articles"."slug";
      `,
      values: [userId, dto.description, dto.image.name, dto.name, dto.status, dto.text],
    });
    const userArticle = userArticleResult.rows[0];
    /* istanbul ignore next */
    if (!userArticle) {
      throw new Error("Unexpected Error");
    }

    return userArticle;
  });
}

async function getUserArticle(userId: User["id"], userArticleId: UserArticle["id"]) {
  return tracer.startActiveSpan("userArticles.getUserArticle", async (span) => {
    span.setAttributes({
      "user.id": userId,
      "userArticle.id": userArticleId,
    });

    const cachedUserArticle = await userArticlesCache.getValue(userArticleId);
    if (cachedUserArticle) {
      return cachedUserArticle;
    }

    const userArticleResult = await postgres.query<UserArticle>({
      text: `
        SELECT
          "articles"."id",
          "articles"."dateCreated",
          "articles"."dateModified",
          "articles"."datePublished",
          "articles"."description",
          "articles"."image",
          "articles"."name",
          "articles"."slug",
          "articles"."status",
          "articles"."text"
        FROM
          "articles"
        WHERE
          "articles"."authorId" = $1
          AND "articles"."id" = $2;
      `,
      values: [userId, userArticleId],
    });
    const userArticle = userArticleResult.rows[0];
    if (!userArticle) {
      throw new UserArticleNotFoundException();
    }

    return userArticlesCache.setValue(userArticleId, userArticle);
  });
}

async function updateUserArticle(userId: User["id"], userArticleId: UserArticle["id"], dto: UpdateUserArticleDto) {
  return tracer.startActiveSpan("userArticles.updateUserArticle", async (span) => {
    span.setAttributes({
      "user.id": userId,
      "userArticle.id": userArticleId,
    });

    const userArticleResult = await postgres.query<
      Pick<UserArticle, "id" | "slug"> & {
        previousImage: UserArticle["image"];
      }
    >({
      text: `
        WITH
          "previous" AS (
            SELECT
              "articles"."authorId",
              "articles"."id",
              "articles"."image"
            FROM
              "articles"
            WHERE
              "articles"."authorId" = $1
              AND "articles"."id" = $2
          )
        UPDATE "articles"
        SET
          "description" = COALESCE($3, "articles"."description"),
          "image" = COALESCE($4, "articles"."image"),
          "name" = COALESCE($5, "articles"."name"),
          "status" = COALESCE($6, "articles"."status"),
          "text" = COALESCE($7, "articles"."text")
        FROM
          "previous"
        WHERE
          "articles"."authorId" = "previous"."authorId"
          AND "articles"."id" = "previous"."id"
        RETURNING
          "articles"."id",
          "articles"."slug",
          "previous"."image" AS "previousImage";
      `,
      values: [userId, userArticleId, dto.description, dto.image?.name, dto.name, dto.status, dto.text],
    });
    const userArticle = userArticleResult.rows[0];
    if (!userArticle) {
      throw new UserArticleNotFoundException();
    }

    if (dto.image) {
      await removeUserArticleImage(userArticle.previousImage);
    }

    await userArticlesCache.deleteValue(userArticleId);
    await articlesService.articlesCache.deleteValue(userArticleId);

    return userArticle;
  });
}

async function deleteUserArticle(userId: User["id"], userArticleId: UserArticle["id"]) {
  return tracer.startActiveSpan("userArticles.deleteUserArticle", async (span) => {
    span.setAttributes({
      "user.id": userId,
      "userArticle.id": userArticleId,
    });

    const userArticleResult = await postgres.query<Pick<UserArticle, "id" | "image" | "slug">>({
      text: `
        DELETE FROM "articles"
        WHERE
          "articles"."authorId" = $1
          AND "articles"."id" = $2
        RETURNING
          "articles"."id",
          "articles"."image",
          "articles"."slug";
      `,
      values: [userId, userArticleId],
    });
    const userArticle = userArticleResult.rows[0];
    if (!userArticle) {
      throw new UserArticleNotFoundException();
    }

    await removeUserArticleImage(userArticle.image);

    await userArticlesCache.deleteValue(userArticleId);
    await articlesService.articlesCache.deleteValue(userArticleId);
  });
}

async function removeUserArticleImage(userArticleImage: UserArticle["image"]) {
  try {
    await s3.send(
      new S3.DeleteObjectCommand({
        Bucket: env.app.name,
        Key: userArticleImage,
      }),
    );
  } catch (error) {
    logger.emit("ERROR", "Object deletion failed", {
      exception: error,
    });
  }
}

export const userArticlesService = {
  UserArticleNotFoundException,
  userArticlesCache,
  getUserArticles,
  createUserArticle,
  getUserArticle,
  updateUserArticle,
  deleteUserArticle,
};
