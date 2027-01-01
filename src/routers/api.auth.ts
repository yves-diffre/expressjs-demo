import { Router } from "express";
import { apiAuthController } from "../controllers/api.auth";

export const apiAuthRouter = Router();
apiAuthRouter.post("/refresh", apiAuthController.refresh);
apiAuthRouter.post("/sign-in", apiAuthController.signIn);
apiAuthRouter.post("/sign-out", apiAuthController.signOut);
apiAuthRouter.post("/sign-up", apiAuthController.signUp);
