import { agent } from "../jest.agent";

async function getUser(options?: {
  headers?: Partial<{
    Authorization: string;
  }>;
}) {
  return agent.fetch("/api/user", {
    headers: options?.headers,
    method: "GET",
  });
}

export const apiUserClient = {
  getUser,
};
