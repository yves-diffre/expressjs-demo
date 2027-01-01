import { agent } from "../jest.agent";

async function getHealth() {
  return agent.fetch("/api/health", {
    method: "GET",
  });
}

export const apiHealthClient = {
  getHealth,
};
