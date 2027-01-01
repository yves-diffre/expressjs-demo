import { agent } from "../jest.agent";
import type { SignInDto } from "../src/schemas/SignInDto";
import type { SignUpDto } from "../src/schemas/SignUpDto";
import { apiHelpers } from "./api.helpers";

async function signUp(options?: { data?: Partial<SignUpDto> | null }) {
  return agent.fetch("/api/auth/sign-up", {
    data:
      options?.data === null
        ? undefined
        : {
            email: "test-api@example.com",
            name: "Test (API)",
            password: "P@ssw0rd",
            passwordConfirmation: "P@ssw0rd",
            ...options?.data,
          },
    method: "POST",
  });
}

async function signIn(options?: { data?: Partial<SignInDto> | null }) {
  return agent.fetch("/api/auth/sign-in", {
    data:
      options?.data === null
        ? undefined
        : {
            email: "test@example.com",
            password: "P@ssw0rd",
            ...options?.data,
          },
    method: "POST",
  });
}

async function signOut(options?: {
  cookies?: string[];
  headers?: Partial<{
    "X-CSRF-Token": string;
  }>;
}) {
  const csrfToken = await apiHelpers.getCsrfToken();
  return agent.fetch("/api/auth/sign-out", {
    cookies: options?.cookies,
    headers: {
      "X-CSRF-Token": csrfToken,
      ...options?.headers,
    },
    method: "POST",
  });
}

async function refreshToken(options?: {
  cookies?: string[];
  headers?: Partial<{
    "X-CSRF-Token": string;
  }>;
}) {
  const csrfToken = await apiHelpers.getCsrfToken();
  return agent.fetch("/api/auth/refresh", {
    cookies: options?.cookies,
    headers: {
      "X-CSRF-Token": csrfToken,
      ...options?.headers,
    },
    method: "POST",
  });
}

export const apiAuthClient = {
  signUp,
  signIn,
  signOut,
  refreshToken,
};
