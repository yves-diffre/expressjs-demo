import { agent } from "../jest.agent";

async function getCsrfToken() {
  return agent.fetch("/api/csrf-token", {
    method: "GET",
  });
}

export const apiCsrfTokenClient = {
  getCsrfToken,
};
