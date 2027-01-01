import { RedisStore } from "connect-redis";
import session from "express-session";
import { env } from "../shared/env";
import { redis } from "../shared/redis";

export const sessionMiddleware = session({
  cookie: {
    maxAge: env.security.session.maxAge,
    sameSite: env.security.session.sameSite,
    secure: env.security.session.secure,
  },
  name: env.security.session.name,
  resave: false,
  rolling: true,
  saveUninitialized: true,
  secret: env.security.session.secret,
  store: new RedisStore({
    client: redis,
    prefix: `${env.app.name}:${env.security.session.name}:`,
  }),
});
