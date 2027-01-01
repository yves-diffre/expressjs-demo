import i18next from "i18next";
import FsBackend, { type FsBackendOptions } from "i18next-fs-backend";
import * as i18nextHttpMiddleware from "i18next-http-middleware";

declare module "i18next" {
  interface CustomTypeOptions {
    resources: {
      app: typeof import("../../locales/en/app.json");
      components: typeof import("../../locales/en/components.json");
      layouts: typeof import("../../locales/en/layouts.json");
      paths: typeof import("../../locales/en/paths.json");
      problems: typeof import("../../locales/en/problems.json");
      schemas: typeof import("../../locales/en/schemas.json");
    };
  }
}

i18next
  .use(FsBackend)
  .use(i18nextHttpMiddleware.LanguageDetector)
  .init<FsBackendOptions>({
    backend: {
      loadPath: "./locales/{{lng}}/{{ns}}.json",
    },
    fallbackLng: "en",
    initAsync: false,
    interpolation: {
      escapeValue: false,
    },
    load: "languageOnly",
    ns: ["app", "components", "layouts", "paths", "problems", "schemas"],
    preload: ["en"],
  });

i18next.services.formatter?.add("time", (value: Date | string, lng?: string) => {
  const date = new Date(value);
  const datetime = date.toISOString();
  const textContent = new Intl.DateTimeFormat(lng).format(date);
  return `<time datetime="${datetime}">${textContent}</time>`;
});

export { i18next };
