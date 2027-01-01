import crypto from "node:crypto";
import stream from "node:stream";
import type streamWeb from "node:stream/web";
import S3 from "@aws-sdk/client-s3";
import { Upload } from "@aws-sdk/lib-storage";
import createBusboy from "busboy";
import type { NextFunction, Request, Response } from "express";
import * as fileType from "file-type";
import mimeTypes from "mime-types";
import PQueue from "p-queue";
import qs from "qs";
import { exceptions } from "../shared/exceptions";
import { logger } from "../shared/logger";

const localize = {
  en: {
    additionalProperties: "must NOT have additional properties",
    contentLength: "must NOT be longer than allowed content length",
    contentType: "must be equal to one of the allowed content types",
    duplicated: "must NOT have duplicate items",
  },
};

export function multipartMiddleware(options: {
  bucket: string;
  client: S3.S3Client;
  destination: string;
  filters: Record<
    string,
    {
      contentLength: number;
      contentTypes: readonly string[];
    }
  >;
  limits: {
    fields: number;
    files: number;
  };
}) {
  /* istanbul ignore next */
  return (request: Request, _response: Response, next: NextFunction) => {
    const inLanguage = request.t("app:inLanguage") as keyof typeof localize;
    const details = localize[inLanguage];

    if (!request.headers["content-type"]) {
      return next();
    }

    if (!request.is("multipart/form-data")) {
      return next(new exceptions.UnsupportedMediaTypeException("Unsupported Media Type"));
    }

    const abortController = new AbortController();
    const busboy = createBusboy({
      headers: request.headers,
      limits: options.limits,
    });
    const fields = {} as Record<string, string>;
    const files = {} as Record<string, Express.File>;
    const queue = new PQueue({
      concurrency: 1,
    });

    const handle = (fn: () => void | Promise<void>) => {
      return queue.add(async () => {
        try {
          return await fn();
        } catch (error) {
          return send(error);
        }
      });
    };

    let isSent = false;
    const send = (error?: unknown) => {
      if (isSent) {
        return;
      }

      isSent = true;

      if (error) {
        abortController.abort();
        queue.pause();
        request.unpipe(busboy);
      }

      request.body = qs.parse(
        {
          ...fields,
          ...files,
        } as Record<string, string>,
        {
          depth: 32,
        },
      );

      return next(error);
    };

    busboy
      .on("field", (name, value) => {
        return handle(() => {
          const pointer = `#/${name.replace(/\[([^\]]+)\]/g, "/$1")}`;

          if (Object.hasOwn(fields, name) || Object.hasOwn(files, name)) {
            throw new exceptions.ValidationErrorException("Validation Error", {
              errors: [
                {
                  detail: details.duplicated,
                  pointer,
                },
              ],
            });
          }

          fields[name] = value;
        });
      })
      .on("file", (name, value, info) => {
        if (!info.filename) {
          return value.resume();
        }

        return handle(async () => {
          const pointer = `#/${name.replace(/\[([^\]]+)\]/g, "/$1")}`;

          if (Object.hasOwn(fields, name) || Object.hasOwn(files, name)) {
            throw new exceptions.ValidationErrorException("Validation Error", {
              errors: [
                {
                  detail: details.duplicated,
                  pointer,
                },
              ],
            });
          }

          const filter = options.filters[name.replace(/\[\d+\]/g, "[*]")];
          if (!filter) {
            throw new exceptions.ValidationErrorException("Validation Error", {
              errors: [
                {
                  detail: details.additionalProperties,
                  pointer,
                },
              ],
            });
          }

          const file = {
            contentLength: 0,
            contentType: "",
            name: "",
          };
          const bodyStream = value.pipe(
            new stream.Transform({
              transform: (chunk: Buffer, _encoding, callback) => {
                file.contentLength += chunk.length;

                if (file.contentLength > filter.contentLength) {
                  return callback(
                    new exceptions.ValidationErrorException("Validation Error", {
                      errors: [
                        {
                          detail: details.contentLength,
                          pointer,
                        },
                      ],
                    }),
                  );
                }

                return callback(null, chunk);
              },
            }),
          );
          const body = await fileType.fileTypeStream(stream.Readable.toWeb(bodyStream));

          file.contentType = body.fileType?.mime ?? "";
          if (!filter.contentTypes.includes(file.contentType)) {
            throw new exceptions.ValidationErrorException("Validation Error", {
              errors: [
                {
                  detail: details.contentType,
                  pointer,
                },
              ],
            });
          }

          file.name = `${options.destination}/${crypto.randomUUID()}.${mimeTypes.extension(file.contentType)}`;
          const upload = new Upload({
            abortController,
            client: options.client,
            params: {
              Body: stream.Readable.fromWeb(body as streamWeb.ReadableStream),
              Bucket: options.bucket,
              ContentType: file.contentType,
              Key: file.name,
            },
          });
          await upload.done();

          files[name] = file;
        });
      })
      .on("close", () => {
        return handle(() => {
          return send();
        });
      })
      .on("error", (error) => {
        return send(error);
      })
      .on("fieldsLimit", () => {
        return send(new exceptions.ContentTooLargeException("Content Too Large"));
      })
      .on("filesLimit", () => {
        return send(new exceptions.ContentTooLargeException("Content Too Large"));
      });

    request.cleanUp = async () => {
      const objects = Object.values(files).map((file) => {
        return {
          Key: file.name,
        };
      });
      if (objects.length) {
        try {
          const deleteObjectsResult = await options.client.send(
            new S3.DeleteObjectsCommand({
              Bucket: options.bucket,
              Delete: {
                Objects: objects,
              },
            }),
          );
          if (deleteObjectsResult.Errors?.length) {
            logger.emit("ERROR", "Objects deletion failed", {
              exception: deleteObjectsResult.Errors,
            });
          }
        } catch (error) {
          logger.emit("ERROR", "Objects deletion failed", {
            exception: error,
          });
        }
      }
    };

    return request
      .on("aborted", () => {
        return send(new exceptions.ClientClosedRequestException("Client Closed Request"));
      })
      .on("error", (error) => {
        return send(error);
      })
      .pipe(busboy);
  };
}
