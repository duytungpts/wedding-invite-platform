#!/usr/bin/env bash
set -euo pipefail

# Backup hằng đêm cho 1 instance đại lý: pg_dump + tar .media → restic (R2/S3)
# Yêu cầu env: AGENCY_ID, COMPOSE_PROJECT_NAME, POSTGRES_USER, POSTGRES_DB, RESTIC_REPOSITORY, RESTIC_PASSWORD

: "${AGENCY_ID:?Thieu AGENCY_ID}"
POSTGRES_USER="${POSTGRES_USER:-wedding}"
POSTGRES_DB="${POSTGRES_DB:-wedding}"
MEDIA_DIR="${MEDIA_DIR:-/var/lib/wedding/${AGENCY_ID}/media}"
WORK_DIR="$(mktemp -d)"
trap 'rm -rf "$WORK_DIR"' EXIT

STAMP="$(date -u +%Y%m%dT%H%M%SZ)"
echo "[backup] Starting backup for ${AGENCY_ID} at ${STAMP}"

docker compose exec -T postgres pg_dump -U "$POSTGRES_USER" -Fc "$POSTGRES_DB" > "${WORK_DIR}/db.dump"

if [ -d "$MEDIA_DIR" ]; then
  tar -czf "${WORK_DIR}/media.tar.gz" -C "$MEDIA_DIR" .
fi

if command -v restic >/dev/null 2>&1 && [ -n "${RESTIC_REPOSITORY:-}" ]; then
  restic backup "$WORK_DIR" --tag "agency:${AGENCY_ID}" --tag "stamp:${STAMP}"
  restic forget --tag "agency:${AGENCY_ID}" --keep-daily 14 --keep-weekly 4 --prune
  echo "[backup] Uploaded to restic repository"
else
  OUT_FILE="./backup-${AGENCY_ID}-${STAMP}.tar.gz"
  tar -czf "$OUT_FILE" -C "$WORK_DIR" .
  echo "[backup] Saved local archive: ${OUT_FILE}"
fi
