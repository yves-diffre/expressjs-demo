import { doubleCsrf as createDoubleCsrf } from "csrf-csrf";
import { env } from "./env";

export const doubleCsrf = createDoubleCsrf({
  cookieName: env.security.csrfToken.name,
  cookieOptions: {
    httpOnly: true,
    maxAge: env.security.csrfToken.maxAge,
    path: "/api",
    sameSite: env.security.csrfToken.sameSite,
    secure: env.security.csrfToken.secure,
  },
  getCsrfTokenFromRequest: (request) => {
    return request.get("X-CSRF-Token");
  },
  getSecret: () => {
    return env.security.csrfToken.secret;
  },
  getSessionIdentifier: (request) => {
    return request.sessionID;
  },
});
