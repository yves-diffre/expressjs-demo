import type { jest } from "@jest/globals";
import prettier from "@prettier/sync";
import type { FunctionLike } from "jest-mock";
import { JSDOM } from "jsdom";
import type { Response } from "supertest";

function serialize(text: string) {
  return text
    .replace(/\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z?/g, "1970-01-01T00:00:00.000Z")
    .replace(/\d{1,2}\/\d{1,2}\/\d{4}/g, "1/1/1970")
    .replace(/[0-9a-f]{256}/g, "0".repeat(256))
    .replace(/[0-9a-f]{32}/g, "0".repeat(32))
    .replace(/"data":\s*\[[^\]]*\]/g, '"data": []')
    .replace(/"fd":\s*\d+/g, '"fd": 0')
    .replace(
      /[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}/g,
      "00000000-0000-0000-0000-000000000000",
    )
    .replace(
      /e[yw][A-Za-z0-9-_]+\.(?:e[yw][A-Za-z0-9-_]+)?\.[A-Za-z0-9-_]{2,}(?:(?:\.[A-Za-z0-9-_]{2,}){2})?/g,
      "000000000000000000000000000000000000.0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000.0000000000000000000000000000000000000000000",
    );
}

function html(response: Response) {
  return prettier.format(serialize(new JSDOM(response.text).serialize()), {
    parser: "html",
    printWidth: 120,
  });
}

function json(response: Response) {
  return JSON.parse(serialize(JSON.stringify(response.body)));
}

function spyInstance<T extends FunctionLike>(spyInstance: jest.SpiedFunction<T>) {
  return JSON.parse(serialize(JSON.stringify(spyInstance.mock.calls)));
}

export const serializers = {
  html,
  json,
  spyInstance,
};
