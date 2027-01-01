import { agent } from "../jest.agent";

async function renderHomePage() {
  return agent.fetch("/", {
    method: "GET",
  });
}

export const uiHomeClient = {
  renderHomePage,
};
