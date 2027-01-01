import { createClient } from "redis";
import { env } from "./env";

export const redis = createClient({
  database: env.redis.database,
  password: env.redis.password,
  socket: {
    host: env.redis.host,
    port: env.redis.port,
  },
  username: env.redis.user,
});
