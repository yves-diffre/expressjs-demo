import { agent } from "../jest.agent";

async function renderUserHomePage() {
  return agent.fetch("/user", {
    method: "GET",
  });
}

export const uiUserClient = {
  renderUserHomePage,
};
