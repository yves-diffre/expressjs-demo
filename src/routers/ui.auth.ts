import { Router } from "express";
import { uiAuthController } from "../controllers/ui.auth";

export const uiAuthRouter = Router();
uiAuthRouter.get("/sign-in", uiAuthController.renderSignInPage);
uiAuthRouter.post("/sign-in", uiAuthController.signIn);
uiAuthRouter.post("/sign-out", uiAuthController.signOut);
uiAuthRouter.get("/sign-up", uiAuthController.renderSignUpPage);
uiAuthRouter.post("/sign-up", uiAuthController.signUp);
