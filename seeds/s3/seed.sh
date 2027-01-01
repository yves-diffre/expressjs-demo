#!/bin/sh
set -eu

basedir=$(cd -- "$(dirname -- "$0")" && pwd)

export AWS_ACCESS_KEY_ID="$AWS_ADMIN_ACCESS_KEY_ID"
export AWS_SECRET_ACCESS_KEY="$AWS_ADMIN_SECRET_ACCESS_KEY"

aws s3 sync "$basedir"/dump s3://"$APP_NAME"
