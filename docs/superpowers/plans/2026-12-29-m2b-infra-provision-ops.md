# M2b Implementation Plan — Branding Settings, License Worker, Provisioner CLI, Docker/Caddy, Backup/Restore

**Goal:** Hoàn thiện nửa hạ tầng & vận hành của M2 (design doc mục 6.8, 8-F1/F5, 10, 11): cài đặt thương hiệu & bật/tắt 12 mẫu trong admin, `/api/health`, `WorkerLicenseVerifier` (cache 24h + grace offline 30 ngày), Cloudflare License Worker (`apps/license-worker`), production Docker + Caddyfile on-demand TLS, Provisioner CLI (`packages/provisioner` — F1 7 bước + F5 archive/restore), và backup/restore scripts.

**Global Constraints:**
- Không commit/push (owner tự commit).
- Boundary `packages/core` sạch; mọi package có unit test + typecheck + lint xanh.

---

### Task 1: Admin Branding & Template Enablement (`/admin/settings`)
- Add `UpdateAgencyProfile` use case + unit tests trong `packages/core/src/agency/use-cases.ts`.
- Create `apps/web/src/app/admin/(dashboard)/settings/page.tsx` + `actions.ts` (chỉnh tên studio, màu thương hiệu, domain, bật/tắt từng mẫu trong 12 mẫu).
- Add link `Cài đặt` vào `apps/web/src/app/admin/(dashboard)/layout.tsx`.

### Task 2: Health endpoint + `WorkerLicenseVerifier` (24h cache + 30d grace fallback)
- Create `apps/web/src/app/api/health/route.ts` (kiểm tra DB `SELECT 1`, license status, trả 200/503).
- Upgrade `apps/web/src/adapters/license.ts` thêm `WorkerLicenseVerifier` (phone-home tới `LICENSE_WORKER_URL` với `LICENSE_KEY`, cache 24h, offline ≤ 30 ngày → `grace`, > 30 ngày → `lapsed`) + unit tests.
- Wire `composition.ts`: nếu có `LICENSE_WORKER_URL` + `LICENSE_KEY` dùng `WorkerLicenseVerifier`, ngược lại fallback `EnvLicenseVerifier`.

### Task 3: Cloudflare License Worker (`apps/license-worker`)
- Create `apps/license-worker/` (TypeScript handler + `wrangler.toml` + Vitest tests):
  - `GET /v1/verify?key=...` → trả `{ status, plan, expiresAt }` (tự suy `lapsed` nếu quá `expiresAt`, 404 nếu key không tồn tại).
  - `POST /v1/licenses` (Bearer `ADMIN_API_TOKEN`) → phát hành / gia hạn license vào KV.

### Task 4: Production Docker, Compose & Caddyfile
- Create `Dockerfile` (multi-stage pnpm + Next.js standalone + `sharp` + `drizzle-kit` migration runner lúc boot).
- Create `infra/docker-compose.prod.yml` (template per-instance `web` + `postgres` + `caddy` với healthcheck và volume `.media`).
- Create `infra/caddy/Caddyfile` (reverse proxy, security headers, cache headers `/media/*` + `/og/*`, on-demand TLS config).

### Task 5: Provisioner CLI (`packages/provisioner`) — F1 (7 bước) & F5 (Archive/Restore)
- Hexagonal CLI package `packages/provisioner`:
  - Ports cho `DbProvisioner`, `AppDeployer`, `DnsProvider` (Cloudflare API), `LicenseIssuer`, `AdminInviter`, `MonitorEnroller`, `ArchiveStore` (local/R2).
  - `provisionTenant` orchestrator chạy đủ 7 bước F1 theo thứ tự, trả báo cáo thời gian + admin setup URL, hỗ trợ `--dry-run`.
  - `archiveTenant` & `restoreTenant` (F5) với unit tests đầy đủ.
  - CLI entrypoint `bin/provisioner.ts` (`provision`, `archive`, `restore`).

### Task 6: Backup/Restore scripts, README & Cổng nghiệm thu M2b
- Create `infra/scripts/backup.sh` (`pg_dump` + tar `.media` → `restic` / R2) & `infra/scripts/restore.sh`.
- Update `README.md` (liên kết plan M2b + hướng dẫn deploy/provision).
- Verify: `pnpm test`, `pnpm typecheck`, `pnpm lint`, contract tests, E2E M1 + M2a/M2b settings.
