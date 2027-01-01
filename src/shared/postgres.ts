import Postgres from "pg";
import { env } from "./env";

export const postgres = new Postgres.Pool({
  database: env.postgres.database,
  host: env.postgres.host,
  options: `-c search_path=${env.app.name}`,
  password: env.postgres.password,
  port: env.postgres.port,
  user: env.postgres.user,
});
