import type { NextFunction, Request, Response } from "express";
import { bodyGuard } from "../guards/body";
import { parametersGuard } from "../guards/parameters";
import { multipartMiddleware as createMultipartMiddleware } from "../middlewares/multipart";
import { Page } from "../parameters/Page";
import { PageSize } from "../parameters/PageSize";
import { UserArticleId } from "../parameters/UserArticleId";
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

const getUserArticles = [
  userArticlesGuard,
  async (request: Request, response: Response, _next: NextFunction) => {
    const authenticatedUser = request.user as User;
    const parameters = request.parameters as UserArticlesParameters;
    const userArticles = await userArticlesService.getUserArticles(authenticatedUser.id, parameters);
    return response.status(200).json(userArticles);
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
    fields: 5,
    files: 1,
  },
});

const createUserArticle = [
  multipartMiddleware,
  bodyGuard(CreateUserArticleDto),
  async (request: Request, response: Response, _next: NextFunction) => {
    const authenticatedUser = request.user as User;
    const dto = request.body as CreateUserArticleDto;
    const userArticle = await userArticlesService.createUserArticle(authenticatedUser.id, dto);
    return response.status(201).location(`/api/user/articles/${userArticle.id}`).send();
  },
];

type UserArticleParameters = {
  userArticleId: UserArticleId;
};

const userArticleGuard = [
  parametersGuard([UserArticleId]),
  async (request: Request, response: Response, next: NextFunction) => {
    const authenticatedUser = request.user as User;
    const parameters = request.parameters as UserArticleParameters;
    const userArticle = await userArticlesService.getUserArticle(authenticatedUser.id, parameters.userArticleId);
    response.locals.userArticle = userArticle;
    return next();
  },
];

const getUserArticle = [
  async (_request: Request, response: Response, _next: NextFunction) => {
    const userArticle = response.locals.userArticle;
    return response.status(200).json(userArticle);
  },
];

const updateUserArticle = [
  multipartMiddleware,
  bodyGuard(UpdateUserArticleDto),
  async (request: Request, response: Response, _next: NextFunction) => {
    const authenticatedUser = request.user as User;
    const dto = request.body as UpdateUserArticleDto;
    const parameters = request.parameters as UserArticleParameters;
    await userArticlesService.updateUserArticle(authenticatedUser.id, parameters.userArticleId, dto);
    return response.status(204).send();
  },
];

const deleteUserArticle = [
  async (request: Request, response: Response, _next: NextFunction) => {
    const authenticatedUser = request.user as User;
    const parameters = request.parameters as UserArticleParameters;
    await userArticlesService.deleteUserArticle(authenticatedUser.id, parameters.userArticleId);
    return response.status(204).send();
  },
];

export const apiUserArticlesController = {
  userArticlesGuard,
  getUserArticles,
  createUserArticle,
  userArticleGuard,
  getUserArticle,
  updateUserArticle,
  deleteUserArticle,
};
