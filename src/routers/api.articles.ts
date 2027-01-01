import { Router } from "express";
import { apiArticlesController } from "../controllers/api.articles";

export const apiArticlesRouter = Router();
apiArticlesRouter.get("/", apiArticlesController.getArticles);

const apiArticleRouter = Router({ mergeParams: true });
apiArticleRouter.use(apiArticlesController.articleGuard);
apiArticleRouter.get("/", apiArticlesController.getArticle);
apiArticlesRouter.use("/:articleId", apiArticleRouter);
