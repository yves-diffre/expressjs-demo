import { agent } from "../jest.agent";
import type { SendContactDto } from "../src/schemas/SendContactDto";

async function sendContact(options?: { data?: Partial<SendContactDto> | null }) {
  return agent.fetch("/api/contact", {
    data:
      options?.data === null
        ? undefined
        : {
            senderEmail: "test@example.com",
            senderName: "Test",
            subject: "Lorem ipsum dolor.",
            text: "Lorem ipsum dolor sit amet consectetur.",
            ...options?.data,
          },
    method: "POST",
  });
}

export const apiContactClient = {
  sendContact,
};
