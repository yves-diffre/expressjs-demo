import { agent } from "../jest.agent";

async function getCsrfToken() {
  return agent.fetch("/csrf-token", {
    method: "GET",
  });
}

export const uiCsrfTokenClient = {
  getCsrfToken,
};
