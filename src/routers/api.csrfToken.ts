import { Router } from "express";
import { apiCsrfTokenController } from "../controllers/api.csrfToken";

export const apiCsrfTokenRouter = Router();
apiCsrfTokenRouter.get("/", apiCsrfTokenController.getCsrfToken);
