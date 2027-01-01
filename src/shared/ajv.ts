import { Ajv } from "ajv";
import addFormats from "ajv-formats";
import addKeywords from "ajv-keywords";

export const ajv = new Ajv({
  allErrors: true,
  coerceTypes: true,
  messages: false,
  removeAdditional: true,
  useDefaults: true,
});

addFormats(ajv);
addKeywords(ajv);

ajv
  .addKeyword({
    async: false,
    keyword: "x-contentLength",
  })
  .addKeyword({
    async: false,
    keyword: "x-contentTypes",
  });
