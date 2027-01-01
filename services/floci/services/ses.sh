#!/bin/sh
set -eu

aws sesv2 create-email-identity \
  --email-identity "$APP_EMAIL"
