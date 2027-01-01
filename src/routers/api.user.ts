import { Router } from "express";
import { apiUserController } from "../controllers/api.user";
import { apiUserArticlesController } from "../controllers/api.userArticles";
import { accessTokenGuard } from "../guards/accessToken";

export const apiUserRouter = Router();
apiUserRouter.use(accessTokenGuard);
apiUserRouter.get("/", apiUserController.getUser);

const apiUserArticlesRouter = Router();
apiUserArticlesRouter.get("/", apiUserArticlesController.getUserArticles);
apiUserArticlesRouter.post("/", apiUserArticlesController.createUserArticle);
apiUserRouter.use("/articles", apiUserArticlesRouter);

const apiUserArticleRouter = Router({ mergeParams: true });
apiUserArticleRouter.use(apiUserArticlesController.userArticleGuard);
apiUserArticleRouter.get("/", apiUserArticlesController.getUserArticle);
apiUserArticleRouter.patch("/", apiUserArticlesController.updateUserArticle);
apiUserArticleRouter.delete("/", apiUserArticlesController.deleteUserArticle);
apiUserArticlesRouter.use("/:userArticleId", apiUserArticleRouter);
