import SES from "@aws-sdk/client-sesv2";
import { env } from "./env";

export const ses = new SES.SESv2Client({
  credentials: {
    accessKeyId: env.aws.accessKeyId,
    secretAccessKey: env.aws.secretAccessKey,
  },
  endpoint: env.aws.endpointUrl,
  region: env.aws.region,
});
