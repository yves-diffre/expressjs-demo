import { Router } from "express";
import { uiCsrfTokenController } from "../controllers/ui.csrfToken";

export const uiCsrfTokenRouter = Router();
uiCsrfTokenRouter.get("/", uiCsrfTokenController.getCsrfToken);
