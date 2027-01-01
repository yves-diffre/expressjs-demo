import { bootstrap } from "../src/bootstrap";
import { server } from "../src/server";
import { env } from "../src/shared/env";
import { logger } from "../src/shared/logger";

server
  .on("listening", () => {
    const address = server.address();
    if (address) {
      const bind = typeof address === "string" ? `pipe ${address}` : `port ${address.port}`;
      logger.emit("INFO", `Server is listening on ${bind}`);
    }
  })
  .on("error", (error: NodeJS.ErrnoException) => {
    if (error.syscall !== "listen") {
      throw error;
    }

    if (error.code === "EACCES") {
      logger.emit("ERROR", "Server requires elevated privileges", {
        exception: error,
      });
      process.exit(1);
    } else if (error.code === "EADDRINUSE") {
      logger.emit("ERROR", "Server is already in use", {
        exception: error,
      });
      process.exit(1);
    } else {
      throw error;
    }
  });

(async () => {
  try {
    logger.emit("INFO", "Server is starting");
    await bootstrap.setup();
    server.listen(env.app.port, env.app.host);
  } catch (error) {
    logger.emit("ERROR", "Server startup failed", {
      exception: error,
    });
    process.exit(1);
  }
})();
