import * as i18nextHttpMiddleware from "i18next-http-middleware";
import { i18next } from "../shared/i18next";

export const i18nMiddleware = i18nextHttpMiddleware.handle(i18next);
