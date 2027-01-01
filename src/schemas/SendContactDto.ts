import { Contact } from "./Contact";

export type SendContactDto = {
  senderEmail: Contact["senderEmail"];
  senderName: Contact["senderName"];
  subject: Contact["subject"];
  text: Contact["text"];
};

export const SendContactDto = {
  additionalProperties: false,
  properties: {
    senderEmail: Contact.properties.senderEmail,
    senderName: Contact.properties.senderName,
    subject: Contact.properties.subject,
    text: Contact.properties.text,
  },
  required: ["senderEmail", "senderName", "subject", "text"],
  type: "object",
} as const;
