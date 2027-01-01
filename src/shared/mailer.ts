import SES from "@aws-sdk/client-sesv2";
import { createTransport } from "nodemailer";
import { ses } from "./ses";

export const mailer = createTransport({
  SES: {
    SendEmailCommand: SES.SendEmailCommand,
    sesClient: ses,
  },
});
