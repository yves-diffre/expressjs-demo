import express from "express";
import { bodyMiddleware } from "./middlewares/body";
import { cookieMiddleware } from "./middlewares/cookie";
import { errorMiddleware } from "./middlewares/error";
import { flashMiddleware } from "./middlewares/flash";
import { handlebarsMiddleware } from "./middlewares/handlebars";
import { i18nMiddleware } from "./middlewares/i18n";
import { passportMiddleware } from "./middlewares/passport";
import { prgMiddleware } from "./middlewares/prg";
import { sessionMiddleware } from "./middlewares/session";
import { apiArticlesRouter } from "./routers/api.articles";
import { apiAuthRouter } from "./routers/api.auth";
import { apiContactRouter } from "./routers/api.contact";
import { apiCsrfTokenRouter } from "./routers/api.csrfToken";
import { apiUserRouter } from "./routers/api.user";
import { uiArticlesRouter } from "./routers/ui.articles";
import { uiAuthRouter } from "./routers/ui.auth";
import { uiContactRouter } from "./routers/ui.contact";
import { uiCsrfTokenRouter } from "./routers/ui.csrfToken";
import { uiHomeRouter } from "./routers/ui.home";
import { uiUserRouter } from "./routers/ui.user";
import { handlebars } from "./shared/handlebars";

export const app = express();

app.disable("x-powered-by");
app.set("trust proxy", true);

app.engine("hbs", handlebars.engine);
app.set("view engine", "hbs");

app.use(bodyMiddleware);
app.use(cookieMiddleware);
app.use(handlebarsMiddleware);
app.use(i18nMiddleware);
app.use(sessionMiddleware);

const apiApp = express();
apiApp.use("/articles", apiArticlesRouter);
apiApp.use("/auth", apiAuthRouter);
apiApp.use("/contact", apiContactRouter);
apiApp.use("/csrf-token", apiCsrfTokenRouter);
apiApp.use("/user", apiUserRouter);
app.use("/api", apiApp);

const uiApp = express();
uiApp.use(flashMiddleware);
uiApp.use(passportMiddleware);
uiApp.use(prgMiddleware);
uiApp.use("/", uiHomeRouter);
uiApp.use("/articles", uiArticlesRouter);
uiApp.use("/auth", uiAuthRouter);
uiApp.use("/contact", uiContactRouter);
uiApp.use("/csrf-token", uiCsrfTokenRouter);
uiApp.use("/user", uiUserRouter);
app.use("/", uiApp);

app.use(errorMiddleware);
