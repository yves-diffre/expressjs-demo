#!/bin/sh
set -eu

export AWS_ACCESS_KEY_ID="$AWS_ADMIN_ACCESS_KEY_ID"
export AWS_SECRET_ACCESS_KEY="$AWS_ADMIN_SECRET_ACCESS_KEY"

if [ -f "./.aws/credentials" ]; then
read -r access_key_id secret_access_key <<EOF
$(
  grep -E '^(access_key_id|secret_access_key)' ./.aws/credentials |
  cut -d '=' -f2 |
  xargs
)
EOF
else
mkdir --parents ./.aws
read -r access_key_id secret_access_key <<EOF
$(
  aws iam create-access-key \
    --output text \
    --query 'AccessKey.[AccessKeyId,SecretAccessKey]' \
    --user-name "$APP_NAME"
)
EOF
cat > ./.aws/credentials <<EOF
[$APP_NAME]
access_key_id = $access_key_id
secret_access_key = $secret_access_key
EOF
fi
export AWS_APP_ACCESS_KEY_ID="$access_key_id"
export AWS_APP_SECRET_ACCESS_KEY="$secret_access_key"

npm exec -- tsx watch \
  --import=./bin/instrumentation.ts \
  --include=./locales \
  --inspect=0.0.0.0:9229 \
  ./bin/www.ts &

export TSC_WATCHDIRECTORY=DynamicPriorityPolling
export TSC_WATCHFILE=DynamicPriorityPolling
npm exec -- tsc --watch &

watchexec \
  --watch ./public \
  -- aws s3 sync ./public s3://"$APP_NAME" &

wait
