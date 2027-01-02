#!/bin/sh
set -eu

if [ "${SKIP_MIGRATE:-0}" != "1" ]; then
  node /app/apps/web/scripts/db-migrate.mjs
fi

exec node /app/apps/web/server.js
