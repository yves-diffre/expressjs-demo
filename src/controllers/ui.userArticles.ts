import type { NextFunction, Request, Response } from "express";
import { bodyGuard } from "../guards/body";
import { csrfSyncGuard } from "../guards/csrfSync";
import { parametersGuard } from "../guards/parameters";
import { multipartMiddleware as createMultipartMiddleware } from "../middlewares/multipart";
import { Page } from "../parameters/Page";
import { PageSize } from "../parameters/PageSize";
import { UserArticleId } from "../parameters/UserArticleId";
import { UserArticleSlug } from "../parameters/UserArticleSlug";
import { CreateUserArticleDto } from "../schemas/CreateUserArticleDto";
import { UpdateUserArticleDto } from "../schemas/UpdateUserArticleDto";
import type { User } from "../schemas/User";
import { UserArticle } from "../schemas/UserArticle";
import { userArticlesService } from "../services/userArticles";
import { env } from "../shared/env";
import { s3 } from "../shared/s3";

type UserArticlesParameters = {
  page: Page;
  pageSize: PageSize;
};

const userArticlesGuard = parametersGuard([Page, PageSize]);

const renderUserArticlesPage = [
  userArticlesGuard,
  async (request: Request, response: Response, _next: NextFunction) => {
    const authenticatedUser = request.user as User;
    const parameters = request.parameters as UserArticlesParameters;
    const userArticles = await userArticlesService.getUserArticles(authenticatedUser.id, parameters);
    return response.status(200).handlebars("pages/user_articles", {
      userArticles,
    });
  },
];

const multipartMiddleware = createMultipartMiddleware({
  bucket: env.app.name,
  client: s3,
  destination: "medias/articles",
  filters: {
    image: {
      contentLength: UserArticle.properties.image["x-contentLength"],
      contentTypes: UserArticle.properties.image["x-contentTypes"],
    },
  },
  limits: {
    fields: 6,
    files: 1,
  },
});

const renderCreateUserArticlePage = [
  (_request: Request, response: Response, _next: NextFunction) => {
    return response.status(200).handlebars("pages/user_articles_create", {
      schema: CreateUserArticleDto,
    });
  },
];

const createUserArticle = [
  multipartMiddleware,
  csrfSyncGuard,
  bodyGuard(CreateUserArticleDto),
  async (request: Request, _response: Response, _next: NextFunction) => {
    const authenticatedUser = request.user as User;
    const dto = request.body as CreateUserArticleDto;
    const userArticle = await userArticlesService.createUserArticle(authenticatedUser.id, dto);
    return request.prg.success({
      message: request.t("paths:user_articles_create.post.successMessage"),
      to: request.t("paths:user_articles_{userArticleSlug}--{userArticleId}.url", {
        userArticleId: userArticle.id,
        userArticleSlug: userArticle.slug,
      }),
    });
  },
  (error: unknown, request: Request, _response: Response, _next: NextFunction) => {
    return request.prg.error({
      error,
      message: request.t("paths:user_articles_create.post.errorMessage", {
        returnObjects: true,
      }),
      to: request.t("paths:user_articles_create.url"),
    });
  },
];

type UserArticleParameters = {
  userArticleId: UserArticleId;
  userArticleSlug?: UserArticleSlug;
};

const userArticleGuard = [
  parametersGuard([UserArticleId, UserArticleSlug]),
  async (request: Request, response: Response, next: NextFunction) => {
    const authenticatedUser = request.user as User;
    const parameters = request.parameters as UserArticleParameters;
    const userArticle = await userArticlesService.getUserArticle(authenticatedUser.id, parameters.userArticleId);
    response.locals.userArticle = userArticle;

    if (request.method === "GET" && userArticle.slug !== parameters.userArticleSlug) {
      return response.redirect(
        301,
        request.t("paths:user_articles_{userArticleSlug}--{userArticleId}.url", {
          userArticleId: userArticle.id,
          userArticleSlug: userArticle.slug,
        }),
      );
    }

    return next();
  },
];

const renderUserArticlePage = [
  async (_request: Request, response: Response, _next: NextFunction) => {
    const userArticle = response.locals.userArticle;
    return response.status(200).handlebars("pages/user_articles_{userArticleSlug}--{userArticleId}", {
      schema: UpdateUserArticleDto,
      userArticle,
    });
  },
];

const updateUserArticle = [
  multipartMiddleware,
  csrfSyncGuard,
  bodyGuard(UpdateUserArticleDto),
  async (request: Request, _response: Response, _next: NextFunction) => {
    const authenticatedUser = request.user as User;
    const dto = request.body as UpdateUserArticleDto;
    const parameters = request.parameters as UserArticleParameters;
    const userArticle = await userArticlesService.updateUserArticle(
      authenticatedUser.id,
      parameters.userArticleId,
      dto,
    );
    return request.prg.success({
      message: request.t("paths:user_articles_{userArticleSlug}--{userArticleId}_update.post.successMessage"),
      to: request.t("paths:user_articles_{userArticleSlug}--{userArticleId}.url", {
        userArticleId: userArticle.id,
        userArticleSlug: userArticle.slug,
      }),
    });
  },
  (error: unknown, request: Request, _response: Response, _next: NextFunction) => {
    return request.prg.error({
      error,
      message: request.t("paths:user_articles_{userArticleSlug}--{userArticleId}_update.post.errorMessage", {
        returnObjects: true,
      }),
      to: request.t("paths:user_articles_{userArticleSlug}--{userArticleId}.url", request.params),
    });
  },
];

const deleteUserArticle = [
  csrfSyncGuard,
  async (request: Request, _response: Response, _next: NextFunction) => {
    const authenticatedUser = request.user as User;
    const parameters = request.parameters as UserArticleParameters;
    await userArticlesService.deleteUserArticle(authenticatedUser.id, parameters.userArticleId);
    return request.prg.success({
      message: request.t("paths:user_articles_{userArticleSlug}--{userArticleId}_delete.post.successMessage"),
      to: request.t("paths:user_articles.url"),
    });
  },
  (error: unknown, request: Request, _response: Response, _next: NextFunction) => {
    return request.prg.error({
      error,
      message: request.t("paths:user_articles_{userArticleSlug}--{userArticleId}_delete.post.errorMessage", {
        returnObjects: true,
      }),
      to: request.t("paths:user_articles_{userArticleSlug}--{userArticleId}.url", request.params),
    });
  },
];

export const uiUserArticlesController = {
  userArticlesGuard,
  renderUserArticlesPage,
  renderCreateUserArticlePage,
  createUserArticle,
  userArticleGuard,
  renderUserArticlePage,
  updateUserArticle,
  deleteUserArticle,
};
