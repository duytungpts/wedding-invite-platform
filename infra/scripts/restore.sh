#!/usr/bin/env bash
set -euo pipefail

# Khôi phục một site từ bản sao lưu. GHI ĐÈ toàn bộ dữ liệu và ảnh hiện có của site đó.
#   restore.sh <ma-dai-ly> <tep.tar> --ghi-de
# Bản lấy từ restic: gói lại db.dump và media.tar.gz thành một tệp .tar.

ID="${1:?Dung: restore.sh <ma-dai-ly> <tep.tar> --ghi-de}"
FILE="${2:?Thieu tep sao luu}"
[ "${3:-}" = "--ghi-de" ] || { echo "[restore] Lenh nay ghi de du lieu cua $ID. Them --ghi-de de chay." >&2; exit 1; }

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SITES_DIR="${SITES_DIR:-/srv/wedding/sites}"
DB="wedding_${ID//-/_}"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
compose() { docker compose -p "wedding-$ID" --env-file "$SITES_DIR/$ID/.env" -f "$ROOT/docker-compose.prod.yml" "$@"; }

# Kiểm tra đủ và đọc được cả hai phần trước khi đụng vào dữ liệu đang có
tar -xf "$FILE" -C "$WORK" db.dump media.tar.gz
docker exec -i wedding-postgres pg_restore --list < "$WORK/db.dump" > /dev/null
tar -tzf "$WORK/media.tar.gz" > /dev/null

compose stop web
docker exec wedding-postgres psql -v ON_ERROR_STOP=1 -qU postgres -c "drop database if exists $DB with (force)" -c "create database $DB owner $DB" -c "revoke connect on database $DB from public"
docker exec -i wedding-postgres pg_restore -U postgres --exit-on-error -d "$DB" < "$WORK/db.dump"
compose run --rm -T --no-deps --entrypoint sh web -c 'rm -rf /app/.media/* && tar -C /app/.media -xzf -' < "$WORK/media.tar.gz"
compose up -d
echo "[restore] Xong $ID. Mo thu mot thiep va mot anh truoc khi bao khach."
