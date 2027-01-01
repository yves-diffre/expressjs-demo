#!/bin/sh
set -eu

basedir=$(cd -- "$(dirname -- "$0")" && pwd)

export PGOPTIONS=--search_path="$APP_NAME"
export PGPASSWORD="$POSTGRES_ADMIN_PASSWORD"

psql \
  --dbname="$POSTGRES_DATABASE" \
  --file="$basedir"/dump.sql \
  --host="$POSTGRES_HOST" \
  --port="$POSTGRES_PORT" \
  --username="$POSTGRES_ADMIN_USER"
