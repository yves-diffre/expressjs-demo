import { DockerComposeEnvironment, type StartedDockerComposeEnvironment, Wait } from "testcontainers";

process.env.APP_DEBUG = "false";
process.env.POSTGRES_HOST = "";
process.env.POSTGRES_PORT = "";
process.env.REDIS_HOST = "";
process.env.REDIS_PORT = "";

let environment: StartedDockerComposeEnvironment;

async function setup() {
  environment = await new DockerComposeEnvironment(".", "compose.yaml")
    .withWaitStrategy("liquibase-1", Wait.forOneShotStartup())
    .withWaitStrategy("postgres-1", Wait.forHealthCheck())
    .withWaitStrategy("redis-1", Wait.forHealthCheck())
    .up(["liquibase", "postgres", "redis"]);

  const postgresContainer = environment.getContainer("postgres-1");
  process.env.POSTGRES_HOST = postgresContainer.getHost();
  process.env.POSTGRES_PORT = postgresContainer.getMappedPort(5432).toString();
  await postgresContainer.copyDirectoriesToContainer([
    {
      source: "./seeds/postgres",
      target: "/seed",
    },
  ]);
  await postgresContainer.exec(["sh", "./seed/seed.sh"]);

  const redisContainer = environment.getContainer("redis-1");
  process.env.REDIS_HOST = redisContainer.getHost();
  process.env.REDIS_PORT = redisContainer.getMappedPort(6379).toString();
}

async function teardown() {
  await environment.down();
}

export const global = {
  setup,
  teardown,
};
