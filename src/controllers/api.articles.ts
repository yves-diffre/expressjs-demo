import type { NextFunction, Request, Response } from "express";
import { parametersGuard } from "../guards/parameters";
import { ArticleId } from "../parameters/ArticleId";
import { Page } from "../parameters/Page";
import { PageSize } from "../parameters/PageSize";
import { Search } from "../parameters/Search";
import { articlesService } from "../services/articles";

type ArticlesParameters = {
  page: Page;
  pageSize: PageSize;
  search: Search;
};

const articlesGuard = parametersGuard([Page, PageSize, Search]);

const getArticles = [
  articlesGuard,
  async (request: Request, response: Response, _next: NextFunction) => {
    const parameters = request.parameters as ArticlesParameters;
    const articles = await articlesService.getArticles(parameters);
    return response.status(200).json(articles);
  },
];

type ArticleParameters = {
  articleId: ArticleId;
};

const articleGuard = [
  parametersGuard([ArticleId]),
  async (request: Request, response: Response, next: NextFunction) => {
    const parameters = request.parameters as ArticleParameters;
    const article = await articlesService.getArticle(parameters.articleId);
    response.locals.article = article;
    return next();
  },
];

const getArticle = [
  async (_request: Request, response: Response, _next: NextFunction) => {
    const article = response.locals.article;
    return response.status(200).json(article);
  },
];

export const apiArticlesController = {
  articlesGuard,
  getArticles,
  articleGuard,
  getArticle,
};
