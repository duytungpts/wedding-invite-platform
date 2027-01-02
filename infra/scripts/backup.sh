#!/usr/bin/env bash
set -euo pipefail

# Sao lưu cơ sở dữ liệu và ảnh của site đại lý. Thiếu phần nào cũng báo lỗi, không bỏ qua im lặng.
#   backup.sh <ma-dai-ly>     một site
#   backup.sh --all           mọi site, dùng cho lịch hằng đêm; một site lỗi thì các site khác vẫn chạy
# RESTIC_REPOSITORY và RESTIC_PASSWORD: nơi cất ngoài máy chủ.
# BACKUP_DIR: cất trên máy này khi chưa có nơi ngoài. Hỏng ổ đĩa thì mất cả hai.

SITES_DIR="${SITES_DIR:-/srv/wedding/sites}"

backup_one() {
  local id="$1" db="wedding_${1//-/_}" web="wedding-web-$1" stamp rows files
  stamp="$(date -u +%Y%m%dT%H%M%SZ)"
  work="$(mktemp -d)" # không để local: lệnh dọn chạy sau khi hàm đã kết thúc
  trap 'rm -rf "$work"' EXIT

  # Chụp cơ sở dữ liệu trước ảnh: ảnh thêm vào giữa hai bước chỉ thừa chứ không thiếu
  docker exec wedding-postgres pg_dump -U postgres -Fc "$db" > "$work/db.dump"
  rows="$(docker exec wedding-postgres psql -U postgres -d "$db" -Atc 'select count(*) from media_assets')"
  docker exec "$web" tar -C /app/.media -czf - . > "$work/media.tar.gz"
  files="$(tar -tzf "$work/media.tar.gz" | grep -vc '/$' || true)"
  if [ "$files" -lt "$rows" ]; then
    echo "[backup] LOI $id: co $rows anh trong du lieu nhung chi thay $files tep" >&2
    return 1
  fi

  if [ -n "${RESTIC_REPOSITORY:-}" ]; then
    restic backup "$work" --tag "agency:$id"
    restic forget --tag "agency:$id" --group-by tags --keep-daily 14 --keep-weekly 4 --prune
  elif [ -n "${BACKUP_DIR:-}" ]; then
    mkdir -p "$BACKUP_DIR"
    (umask 077; tar -cf "$BACKUP_DIR/$id-$stamp.tar" -C "$work" db.dump media.tar.gz)
    echo "[backup] $BACKUP_DIR/$id-$stamp.tar"
  else
    echo "[backup] LOI: chua dat RESTIC_REPOSITORY hoac BACKUP_DIR" >&2
    return 1
  fi
  date -u +%FT%TZ > "$SITES_DIR/$id/last-backup"
  echo "[backup] $id: $rows anh trong du lieu, $files tep"
}

if [ "${1:-}" = "--all" ]; then
  failed=0 count=0
  for env in "$SITES_DIR"/*/.env; do
    [ -e "$env" ] || continue
    count=$((count + 1))
    "$0" "$(basename "$(dirname "$env")")" || failed=$((failed + 1))
  done
  [ "$count" -gt 0 ] || { echo "[backup] LOI: khong thay site nao trong $SITES_DIR" >&2; exit 1; }
  [ "$failed" -eq 0 ] || { echo "[backup] LOI: $failed/$count site" >&2; exit 1; }
else
  backup_one "${1:?Dung: backup.sh <ma-dai-ly> | --all}"
fi
