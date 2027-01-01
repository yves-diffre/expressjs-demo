import fs from "node:fs";
import type http from "node:http";
import supertest from "supertest";
import { server } from "./src/server";

const instance = supertest.agent(server);

async function fetch(
  url: string,
  options: {
    cookies?: string[];
    data?: object | string;
    headers?: http.IncomingHttpHeaders;
    method: "DELETE" | "GET" | "PATCH" | "POST" | "PUT";
    multipart?: Record<string, boolean | fs.ReadStream | number | string>;
    params?: Record<string, boolean | number | string>;
    redirects?: number;
  },
) {
  const method = options.method.toLowerCase() as "delete" | "get" | "patch" | "post" | "put";
  const request = instance[method](url);

  if (options.cookies) {
    request.set("Cookie", options.cookies.join("; "));
  }

  if (options.data) {
    request.send(options.data);
  }

  if (options.headers) {
    request.set(options.headers);
  }

  if (options.multipart) {
    for (const [name, field] of Object.entries(options.multipart)) {
      if (field !== undefined) {
        if (field instanceof fs.ReadStream) {
          request.attach(name, field);
        } else {
          request.field(name, field);
        }
      }
    }
  }

  if (options.params) {
    request.query(options.params);
  }

  if (options.redirects) {
    request.redirects(options.redirects);
  }

  return request;
}

export const agent = {
  instance,
  accept: instance.accept.bind(instance),
  fetch,
};
