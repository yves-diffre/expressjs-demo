import { agent } from "../jest.agent";
import type { SendContactDto } from "../src/schemas/SendContactDto";
import { uiHelpers } from "./ui.helpers";

async function renderContactPage() {
  return agent.fetch("/contact", {
    method: "GET",
  });
}

async function sendContact(options?: {
  data?: Partial<
    SendContactDto & {
      "X-CSRF-Token": string;
    }
  > | null;
}) {
  const csrfToken = await uiHelpers.getCsrfToken();
  return agent.fetch("/contact/send-contact", {
    data:
      options?.data === null
        ? undefined
        : {
            "X-CSRF-Token": csrfToken,
            senderEmail: "test@example.com",
            senderName: "Test",
            subject: "Lorem ipsum dolor.",
            text: "Lorem ipsum dolor sit amet consectetur.",
            ...options?.data,
          },
    method: "POST",
    redirects: 1,
  });
}

export const uiContactClient = {
  renderContactPage,
  sendContact,
};
