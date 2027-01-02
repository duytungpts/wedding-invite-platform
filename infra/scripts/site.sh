#!/usr/bin/env bash
set -euo pipefail

# Quản lý site đại lý trên một máy chủ.
#   site.sh create <ma-dai-ly> <ten-mien> <email-quan-tri> "<Tên studio>"
#   site.sh update <ma-dai-ly> <ten-anh-docker>      hỏng thì tự quay về bản cũ
#   site.sh list
# Lệnh create đầy đủ lấy ở site chính, trang của đại lý.
# Cần trước: mạng "wedding" và infra/docker-compose.server.yml đang chạy, WEB_IMAGE khi tạo site.

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SITES_DIR="${SITES_DIR:-/srv/wedding/sites}"

die() { echo "[site] $*" >&2; exit 1; }
sql() { docker exec -i wedding-postgres psql -v ON_ERROR_STOP=1 -qU postgres "$@"; }
compose() { docker compose -p "wedding-$1" --env-file "$SITES_DIR/$1/.env" -f "$ROOT/docker-compose.prod.yml" "${@:2}"; }

check_id() { [[ "$1" =~ ^[a-z0-9]([a-z0-9-]{0,30}[a-z0-9])?$ ]] || die "Ma dai ly khong hop le: $1"; }

wait_healthy() {
  local i
  for i in $(seq 1 "${HEALTH_TRIES:-30}"); do
    if docker exec "wedding-web-$1" wget -qO- http://127.0.0.1:3000/api/health >/dev/null 2>&1; then return 0; fi
    sleep "${HEALTH_WAIT:-2}"
  done
  return 1
}

create() {
  local id="$1" domain="$2" email="$3" name="$4"
  check_id "$id"
  [[ "$domain" =~ ^[a-z0-9]([a-z0-9.-]*[a-z0-9])?\.[a-z]{2,}$ ]] || die "Ten mien khong hop le: $domain"
  [[ "$email" == *@* ]] || die "Email khong hop le: $email"
  : "${WEB_IMAGE:?Thieu WEB_IMAGE}"
  # Khong co dich vu trung tam thi site khong nhan duoc goi va mau. Chi bo qua khi dat ro LICENSE_STATUS.
  if [ -z "${LICENSE_STATUS:-}" ]; then
    : "${LICENSE_WORKER_URL:?Thieu LICENSE_WORKER_URL, chep lenh o site chinh}"
    : "${LICENSE_KEY:?Thieu LICENSE_KEY, chep lenh o site chinh}"
  fi
  [ ! -e "$SITES_DIR/$id" ] || die "Site $id da co"

  local db="wedding_${id//-/_}" password
  password="$(openssl rand -hex 18)"
  sql <<SQL
create role $db login password '$password';
create database $db owner $db;
revoke connect on database $db from public;
SQL

  mkdir -p "$SITES_DIR/$id" "$SITES_DIR/caddy"
  (umask 077; cat > "$SITES_DIR/$id/.env" <<ENV
WEB_IMAGE=$WEB_IMAGE
AGENCY_ID=$id
DATABASE_URL=postgres://$db:$password@wedding-postgres:5432/$db
TOKEN_SECRET=$(openssl rand -hex 32)
SESSION_SECRET=$(openssl rand -hex 32)
LICENSE_STATUS=${LICENSE_STATUS:-active}
LICENSE_WORKER_URL=${LICENSE_WORKER_URL:-}
LICENSE_KEY=${LICENSE_KEY:-}
ENV
  )

  compose "$id" up -d
  wait_healthy "$id" || die "Site $id chua chay duoc. Xem: docker logs wedding-web-$id"
  docker exec -e SITE_NAME="$name" -e ADMIN_EMAIL="$email" -e SITE_DOMAIN="$domain" "wedding-web-$id" \
    node /app/apps/web/scripts/setup-site.mjs

  printf '%s {\n\timport wedding wedding-web-%s:3000\n}\n' "$domain" "$id" > "$SITES_DIR/caddy/$id.caddy"
  docker exec wedding-caddy caddy reload --config /etc/caddy/Caddyfile
  echo "[site] Xong: https://$domain/admin"
}

update() {
  local id="$1" image="$2" env old
  check_id "$id"
  env="$SITES_DIR/$id/.env"
  [ -f "$env" ] || die "Khong co site $id"
  old="$(sed -n 's/^WEB_IMAGE=//p' "$env")"
  sed -i "s|^WEB_IMAGE=.*|WEB_IMAGE=$image|" "$env"
  if compose "$id" up -d && wait_healthy "$id"; then
    echo "[site] $id da chay $image"
    return
  fi
  sed -i "s|^WEB_IMAGE=.*|WEB_IMAGE=$old|" "$env"
  compose "$id" up -d
  wait_healthy "$id" || die "$id hong voi ca $image va $old. Can xem ngay: docker logs wedding-web-$id"
  die "$id khong chay duoc voi $image, da quay ve $old"
}

case "${1:-}" in
  create) [ $# -eq 5 ] || die 'Dung: site.sh create <ma> <ten-mien> <email> "<Ten studio>"'; create "${@:2}" ;;
  update) [ $# -eq 3 ] || die 'Dung: site.sh update <ma> <anh-docker>'; update "${@:2}" ;;
  list) for d in "$SITES_DIR"/*/.env; do [ -e "$d" ] && basename "$(dirname "$d")"; done; true ;;
  *) sed -n '4,9p' "$0"; exit 1 ;;
esac
