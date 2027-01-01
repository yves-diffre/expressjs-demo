import { agent } from "../jest.agent";
import type { SignInDto } from "../src/schemas/SignInDto";
import type { SignUpDto } from "../src/schemas/SignUpDto";
import { uiHelpers } from "./ui.helpers";

async function renderSignUpPage() {
  return agent.fetch("/auth/sign-up", {
    method: "GET",
  });
}

async function signUp(options?: {
  data?: Partial<
    SignUpDto & {
      "X-CSRF-Token": string;
    }
  > | null;
}) {
  const csrfToken = await uiHelpers.getCsrfToken();
  return agent.fetch("/auth/sign-up", {
    data:
      options?.data === null
        ? undefined
        : {
            "X-CSRF-Token": csrfToken,
            email: "test-ui@example.com",
            name: "Test (UI)",
            password: "P@ssw0rd",
            passwordConfirmation: "P@ssw0rd",
            ...options?.data,
          },
    method: "POST",
    redirects: 1,
  });
}

async function renderSignInPage() {
  return agent.fetch("/auth/sign-in", {
    method: "GET",
  });
}

async function signIn(options?: {
  data?: Partial<
    SignInDto & {
      "X-CSRF-Token": string;
    }
  > | null;
}) {
  const csrfToken = await uiHelpers.getCsrfToken();
  return agent.fetch("/auth/sign-in", {
    data:
      options?.data === null
        ? undefined
        : {
            "X-CSRF-Token": csrfToken,
            email: "test@example.com",
            password: "P@ssw0rd",
            ...options?.data,
          },
    method: "POST",
    redirects: 1,
  });
}

async function signOut(options?: {
  data?: Partial<{
    "X-CSRF-Token": string;
  }> | null;
}) {
  const csrfToken = await uiHelpers.getCsrfToken();
  return agent.fetch("/auth/sign-out", {
    data:
      options?.data === null
        ? undefined
        : {
            "X-CSRF-Token": csrfToken,
            ...options?.data,
          },
    method: "POST",
    redirects: 1,
  });
}

export const uiAuthClient = {
  renderSignUpPage,
  signUp,
  renderSignInPage,
  signIn,
  signOut,
};
