import type { SchemaObject } from "ajv";
import localize from "ajv-i18n";
import type { NextFunction, Request, Response } from "express";
import { ajv } from "../shared/ajv";
import { exceptions } from "../shared/exceptions";

export function bodyGuard(schema: SchemaObject) {
  const validate = ajv.compile(schema);
  return (request: Request, _response: Response, next: NextFunction) => {
    if (!request.body) {
      return next(new exceptions.BadRequestException("Bad Request"));
    }

    const valid = validate(request.body);
    if (!valid) {
      const inLanguage = request.t("app:inLanguage") as keyof typeof localize;
      localize[inLanguage](validate.errors);
      return next(
        new exceptions.ValidationErrorException("Validation Error", {
          errors: validate.errors?.map((error) => {
            return {
              detail: String(error.message),
              pointer: error.instancePath ? `#${error.instancePath}` : `#/${error.params?.missingProperty}`,
            };
          }),
        }),
      );
    }

    return next();
  };
}
