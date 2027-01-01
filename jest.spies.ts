import { jest } from "@jest/globals";
import { logger } from "./src/shared/logger";
import { mailer } from "./src/shared/mailer";
import { passwords } from "./src/shared/passwords";
import { postgres } from "./src/shared/postgres";
import { redis } from "./src/shared/redis";
import { s3 } from "./src/shared/s3";

export const spies = {
  logger: {
    instance: {
      emit: jest.spyOn(logger.instance, "emit").mockImplementation(() => {
        return Promise.resolve({});
      }),
    },
  },
  mailer: {
    sendMail: jest.spyOn(mailer, "sendMail").mockImplementation(() => {
      return Promise.resolve({});
    }),
  },
  passwords: {
    hash: jest.spyOn(passwords, "hash"),
    needsRehash: jest.spyOn(passwords, "needsRehash"),
  },
  postgres: {
    query: jest.spyOn(postgres, "query") as jest.Mock,
  },
  redis: {
    del: jest.spyOn(redis, "del"),
    get: jest.spyOn(redis, "get"),
    getDel: jest.spyOn(redis, "getDel"),
    ping: jest.spyOn(redis, "ping"),
    setEx: jest.spyOn(redis, "setEx"),
  },
  s3: {
    send: jest.spyOn(s3, "send").mockImplementation(() => {
      return Promise.resolve({});
    }),
  },
};
