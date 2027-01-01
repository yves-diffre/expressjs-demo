import { passwords } from "./shared/passwords";
import { postgres } from "./shared/postgres";
import { redis } from "./shared/redis";

async function ping() {
  return Promise.all([postgres.query("SELECT 1;"), redis.ping()]);
}

async function setup() {
  return Promise.all([passwords.setup(), postgres.query("SELECT 1;"), redis.connect()]);
}

async function teardown() {
  return Promise.allSettled([postgres.end(), redis.quit()]);
}

export const bootstrap = {
  ping,
  setup,
  teardown,
};
