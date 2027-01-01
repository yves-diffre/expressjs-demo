import { csrfSync as createCsrfSync } from "csrf-sync";

export const csrfSync = createCsrfSync({
  getTokenFromRequest: (request) => {
    return request.body?.["X-CSRF-Token"];
  },
});
