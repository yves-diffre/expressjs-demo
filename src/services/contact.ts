import type { SendContactDto } from "../schemas/SendContactDto";
import { env } from "../shared/env";
import { mailer } from "../shared/mailer";
import { traces } from "../shared/traces";

const tracer = traces.getTracer("contact");

async function sendContact(dto: SendContactDto) {
  return tracer.startActiveSpan("contact.sendContact", async () => {
    return mailer.sendMail({
      from: `Contact <${env.app.email}>`,
      replyTo: `${dto.senderName} <${dto.senderEmail}>`,
      subject: dto.subject,
      text: dto.text,
      to: env.app.email,
    });
  });
}

export const contactService = {
  sendContact,
};
