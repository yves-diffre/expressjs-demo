import type { SchemaObject } from "ajv";
import localize from "ajv-i18n";
import type { NextFunction, Request, Response } from "express";
import { ajv } from "../shared/ajv";
import { exceptions } from "../shared/exceptions";

const properties = {
  cookie: "cookies",
  path: "params",
  query: "query",
} as const;

export function parametersGuard(
  schema: {
    name: string;
    in: "cookie" | "path" | "query";
    required?: boolean;
    schema: SchemaObject;
  }[],
) {
  const validate = ajv.compile(
    schema.reduce<SchemaObject>(
      (accumulator, property) => {
        accumulator.properties[property.name] = property.schema;

        if (property.required) {
          accumulator.required.push(property.name);
        }

        return accumulator;
      },
      {
        additionalProperties: false,
        properties: {},
        required: [],
        type: "object",
      },
    ),
  );
  return (request: Request, _response: Response, next: NextFunction) => {
    request.parameters = schema.reduce<Record<string, unknown>>((accumulator, property) => {
      accumulator[property.name] = request[properties[property.in]][property.name];
      return accumulator;
    }, {});

    const valid = validate(request.parameters);
    if (!valid) {
      const inLanguage = request.t("app:inLanguage") as keyof typeof localize;
      localize[inLanguage](validate.errors);
      return next(
        new exceptions.ValidationErrorException("Validation Error", {
          errors: validate.errors?.map((error) => {
            return {
              detail: String(error.message),
              parameter: error.instancePath ? error.instancePath.replace("/", "") : error.params?.missingProperty,
            };
          }),
        }),
      );
    }

    return next();
  };
}
