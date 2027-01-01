#!/bin/sh
set -eu

aws iam create-user \
  --user-name "$APP_NAME"

policy=$(mktemp)
trap 'rm -f "$policy"' EXIT
cat > "$policy" <<EOF
{
  "Statement": [
    {
      "Action": ["s3:AbortMultipartUpload", "s3:DeleteObject", "s3:ListMultipartUploadPart", "s3:PutObject"],
      "Effect": "Allow",
      "Resource": ["arn:aws:s3:::$APP_NAME/*"]
    },
    {
      "Action": ["ses:SendEmail", "ses:SendRawEmail"],
      "Effect": "Allow",
      "Resource": ["*"]
    }
  ],
  "Version": "2012-10-17"
}
EOF
aws iam create-policy \
  --policy-document file://"$policy" \
  --policy-name "$APP_NAME"

aws iam attach-user-policy \
  --policy-arn arn:aws:iam::"$AWS_ACCOUNT_ID":policy/"$APP_NAME" \
  --user-name "$APP_NAME"

aws iam create-access-key \
  --output text \
  --query 'AccessKey.[AccessKeyId,SecretAccessKey]' \
  --user-name "$APP_NAME"
