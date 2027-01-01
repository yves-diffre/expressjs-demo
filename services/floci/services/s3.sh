#!/bin/sh
set -eu

aws s3api create-bucket \
  --bucket "$APP_NAME"

aws s3api put-public-access-block \
  --bucket "$APP_NAME" \
  --public-access-block-configuration '{
    "BlockPublicAcls": true,
    "BlockPublicPolicy": false,
    "IgnorePublicAcls": true,
    "RestrictPublicBuckets": false
  }'

policy=$(mktemp)
trap 'rm -f "$policy"' EXIT
cat > "$policy" <<EOF
{
  "Statement": [
    {
      "Action": ["s3:GetObject"],
      "Effect": "Allow",
      "Principal": "*",
      "Resource": "arn:aws:s3:::$APP_NAME/*"
    }
  ],
  "Version": "2012-10-17"
}
EOF
aws s3api put-bucket-policy \
  --bucket "$APP_NAME" \
  --policy file://"$policy"
