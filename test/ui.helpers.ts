import { agent } from "../jest.agent";

async function getCsrfToken() {
  const response = await agent.fetch("/csrf-token", {
    method: "GET",
  });
  const body = response.body;
  return body.csrfToken;
}

export const uiHelpers = {
  getCsrfToken,
};
