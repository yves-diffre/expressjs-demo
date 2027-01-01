export type Contact = {
  senderEmail: string;
  senderName: string;
  subject: string;
  text: string;
};

export const Contact = {
  additionalProperties: false,
  properties: {
    senderEmail: {
      format: "email",
      transform: ["toLowerCase"],
      type: "string",
    },
    senderName: {
      maxLength: 100,
      minLength: 1,
      transform: ["trim"],
      type: "string",
    },
    subject: {
      maxLength: 100,
      minLength: 1,
      transform: ["trim"],
      type: "string",
    },
    text: {
      maxLength: 5000,
      minLength: 1,
      transform: ["trim"],
      type: "string",
    },
  },
  required: ["senderEmail", "senderName", "subject", "text"],
  type: "object",
} as const;
