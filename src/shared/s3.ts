import S3 from "@aws-sdk/client-s3";
import { env } from "./env";

export const s3 = new S3.S3Client({
  credentials: {
    accessKeyId: env.aws.accessKeyId,
    secretAccessKey: env.aws.secretAccessKey,
  },
  endpoint: env.aws.endpointUrl,
  forcePathStyle: true,
  region: env.aws.region,
});
