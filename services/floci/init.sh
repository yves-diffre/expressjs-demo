#!/bin/sh
set -eu

basedir=$(cd -- "$(dirname -- "$0")" && pwd)

export AWS_ACCESS_KEY_ID="$AWS_ADMIN_ACCESS_KEY_ID"
export AWS_SECRET_ACCESS_KEY="$AWS_ADMIN_SECRET_ACCESS_KEY"

read -r account_id <<EOF
$(
  aws sts get-caller-identity \
    --output text \
    --query Account
)
EOF
export AWS_ACCOUNT_ID="$account_id"

find "$basedir"/services -name "*.sh" -type f | while IFS= read -r file; do
  sh "$file"
done
