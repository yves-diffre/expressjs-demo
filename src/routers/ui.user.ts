import { Router } from "express";
import { uiUserController } from "../controllers/ui.user";
import { uiUserArticlesController } from "../controllers/ui.userArticles";
import { sessionGuard } from "../guards/session";

export const uiUserRouter = Router();
uiUserRouter.use(sessionGuard);
uiUserRouter.get("/", uiUserController.renderUserHomePage);

const uiUserArticlesRouter = Router();
uiUserArticlesRouter.get("/", uiUserArticlesController.renderUserArticlesPage);
uiUserArticlesRouter.get("/create", uiUserArticlesController.renderCreateUserArticlePage);
uiUserArticlesRouter.post("/create", uiUserArticlesController.createUserArticle);
uiUserRouter.use("/articles", uiUserArticlesRouter);

const uiUserArticleRouter = Router({ mergeParams: true });
uiUserArticleRouter.use(uiUserArticlesController.userArticleGuard);
uiUserArticleRouter.get("/", uiUserArticlesController.renderUserArticlePage);
uiUserArticleRouter.post("/delete", uiUserArticlesController.deleteUserArticle);
uiUserArticleRouter.post("/update", uiUserArticlesController.updateUserArticle);
uiUserArticlesRouter.use("/{:userArticleSlug--}:userArticleId", uiUserArticleRouter);
