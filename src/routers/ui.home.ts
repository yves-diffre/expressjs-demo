import { Router } from "express";
import { uiHomeController } from "../controllers/ui.home";

export const uiHomeRouter = Router();
uiHomeRouter.get("/", uiHomeController.renderHomePage);
