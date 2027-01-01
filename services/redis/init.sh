#!/bin/sh
set -eu

mkdir --parents /etc/redis
cat > /etc/redis/users.acl <<EOF
user default off
user $REDIS_ADMIN_USER >$REDIS_ADMIN_PASSWORD on ~* &* +@all
user $REDIS_APP_USER >$REDIS_APP_PASSWORD on ~$APP_NAME:* &* +@all -@dangerous
EOF

redis-server \
  --aclfile /etc/redis/users.acl \
  "$@"
