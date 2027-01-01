import type { NextFunction, Request, Response } from "express";
import { parametersGuard } from "../guards/parameters";
import { ArticleId } from "../parameters/ArticleId";
import { ArticleSlug } from "../parameters/ArticleSlug";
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

const renderArticlesPage = [
  articlesGuard,
  async (request: Request, response: Response, _next: NextFunction) => {
    const parameters = request.parameters as ArticlesParameters;
    request.session.search = parameters.search;
    const articles = await articlesService.getArticles(parameters);
    return response.status(200).handlebars("pages/articles", {
      articles,
    });
  },
];

type ArticleParameters = {
  articleId: ArticleId;
  articleSlug?: ArticleSlug;
};

const articleGuard = [
  parametersGuard([ArticleId, ArticleSlug]),
  async (request: Request, response: Response, next: NextFunction) => {
    const parameters = request.parameters as ArticleParameters;
    const article = await articlesService.getArticle(parameters.articleId);
    response.locals.article = article;

    if (request.method === "GET" && article.slug !== parameters.articleSlug) {
      return response.redirect(
        301,
        request.t("paths:articles_{articleSlug}--{articleId}.url", {
          articleId: article.id,
          articleSlug: article.slug,
        }),
      );
    }

    return next();
  },
];

const renderArticlePage = [
  async (_request: Request, response: Response, _next: NextFunction) => {
    const article = response.locals.article;
    return response.status(200).handlebars("pages/articles_{articleSlug}--{articleId}", {
      article,
    });
  },
];

export const uiArticlesController = {
  articlesGuard,
  renderArticlesPage,
  articleGuard,
  renderArticlePage,
};
