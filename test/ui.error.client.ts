import { agent } from "../jest.agent";

async function handleError() {
  return agent.fetch("/404", {
    method: "GET",
  });
}

export const uiErrorClient = {
  handleError,
};
