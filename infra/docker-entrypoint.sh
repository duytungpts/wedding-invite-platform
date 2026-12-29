#!/bin/sh
set -eu

if [ "${SKIP_MIGRATE:-0}" != "1" ]; then
  echo "[boot] Running idempotent Drizzle migrations..."
  node /app/infra/scripts/migrate-prod.mjs
fi

exec node /app/apps/web/server.js
