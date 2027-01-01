import http from "node:http";
import { createTerminus } from "@godaddy/terminus";
import { app } from "./app";
import { bootstrap } from "./bootstrap";
import { env } from "./shared/env";
import { logger } from "./shared/logger";

export const server = createTerminus(http.createServer(app), {
  healthChecks: {
    "/api/health": async () => {
      await bootstrap.ping();
    },
    __unsafeExposeStackTraces: env.app.debug,
    verbatim: true,
  },
  logger: (message, error) => {
    return logger.emit("ERROR", message, {
      exception: error,
    });
  },
  signals: ["SIGINT", "SIGTERM"],
  useExit0: true,
  beforeShutdown: /* istanbul ignore next */ async () => {
    logger.emit("INFO", "Server is waiting before shutdown");
    return new Promise<void>((resolve) => {
      return setTimeout(resolve, env.app.liveness);
    });
  },
  onShutdown: /* istanbul ignore next */ async () => {
    return logger.emit("INFO", "Server was shut down");
  },
  onSignal: /* istanbul ignore next */ async () => {
    logger.emit("INFO", "Server is shutting down");
    return bootstrap.teardown();
  },
});
