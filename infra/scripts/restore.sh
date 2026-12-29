#!/usr/bin/env bash
set -euo pipefail

# Restore 1 lệnh cho 1 instance đại lý từ file archive (db.dump + media.tar.gz)
# Cách dùng: ./infra/scripts/restore.sh <backup-file.tar.gz>

ARCHIVE_FILE="${1:?Can truyen duong dan file backup .tar.gz}"
POSTGRES_USER="${POSTGRES_USER:-wedding}"
POSTGRES_DB="${POSTGRES_DB:-wedding}"
MEDIA_DIR="${MEDIA_DIR:-./.media}"

WORK_DIR="$(mktemp -d)"
trap 'rm -rf "$WORK_DIR"' EXIT

echo "[restore] Extracting ${ARCHIVE_FILE}..."
tar -xzf "$ARCHIVE_FILE" -C "$WORK_DIR"

echo "[restore] Restoring Postgres database ${POSTGRES_DB}..."
docker compose exec -T postgres pg_restore -U "$POSTGRES_USER" -d "$POSTGRES_DB" --clean --if-exists < "${WORK_DIR}/db.dump"

if [ -f "${WORK_DIR}/media.tar.gz" ]; then
  echo "[restore] Restoring media files to ${MEDIA_DIR}..."
  mkdir -p "$MEDIA_DIR"
  tar -xzf "${WORK_DIR}/media.tar.gz" -C "$MEDIA_DIR"
fi

echo "[restore] Done."
