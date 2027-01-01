#!/bin/sh
set -eu

basedir=$(cd -- "$(dirname -- "$0")" && pwd)

liquibase lpm add postgresql --global
liquibase \
  --changeLogFile=./changelog.xml \
  --logLevel=info \
  --password="$POSTGRES_ADMIN_PASSWORD" \
  --searchPath="$basedir" \
  --url=jdbc:postgresql://"$POSTGRES_HOST":"$POSTGRES_PORT"/"$POSTGRES_DATABASE"?currentSchema="$APP_NAME" \
  --username="$POSTGRES_ADMIN_USER" \
  update
