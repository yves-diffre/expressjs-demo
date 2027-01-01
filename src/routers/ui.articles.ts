import { Router } from "express";
import { uiArticlesController } from "../controllers/ui.articles";

export const uiArticlesRouter = Router();
uiArticlesRouter.get("/", uiArticlesController.renderArticlesPage);

const uiArticleRouter = Router({ mergeParams: true });
uiArticleRouter.use(uiArticlesController.articleGuard);
uiArticleRouter.get("/", uiArticlesController.renderArticlePage);
uiArticlesRouter.use("/{:articleSlug--}:articleId", uiArticleRouter);
