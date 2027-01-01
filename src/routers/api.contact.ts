import { Router } from "express";
import { apiContactController } from "../controllers/api.contact";

export const apiContactRouter = Router();
apiContactRouter.post("/", apiContactController.sendContact);
