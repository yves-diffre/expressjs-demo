import { agent } from "../jest.agent";

async function handleError() {
  return agent.fetch("/api/404", {
    method: "GET",
  });
}

export const apiErrorClient = {
  handleError,
};
