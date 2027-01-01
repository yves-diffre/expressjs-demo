import { Router } from "express";
import { uiContactController } from "../controllers/ui.contact";

export const uiContactRouter = Router();
uiContactRouter.get("/", uiContactController.renderContactPage);
uiContactRouter.post("/send-contact", uiContactController.sendContact);
