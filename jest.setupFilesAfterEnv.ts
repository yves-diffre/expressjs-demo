import { afterAll, beforeAll, beforeEach, jest } from "@jest/globals";
import { bootstrap } from "./src/bootstrap";

beforeAll(async () => {
  await bootstrap.setup();
});

beforeEach(() => {
  jest.clearAllMocks();
});

afterAll(async () => {
  await bootstrap.teardown();
});
