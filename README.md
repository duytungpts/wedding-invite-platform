# wedding-invite-platform

Nền tảng SaaS thiệp cưới điện tử bán cho **đại lý** (studio cưới / tiệm in). Mô hình đã chốt: **đường giữa** — mỗi đại lý một instance riêng trên hạ tầng nền tảng, cấp phát tự động; đại lý tự quản toàn bộ nội dung. Doanh thu: setup một lần + duy trì năm.

## Trạng thái

- ✅ **M1 hoàn thành** (14 task TDD, đã qua code review độc lập + lượt fix): domain core hexagonal, admin auth, tạo/xuất bản thiệp, render 3 mẫu, RSVP + lời chúc có kiểm duyệt, guest link cá nhân hoá, contract + E2E tests xanh.
- ✅ **M2a hoàn thành** (13 task): media upload (sharp WebP + quota), og-image composite, 12 mẫu thiệp + Motion + countdown, nhạc thư viện, magic link cặp đôi (`/sua/[token]`), 5 trang công khai site đại lý + contact leads + showcase.
- ✅ **M2b hoàn thành** (6 task): cài đặt thương hiệu & bật/tắt 12 mẫu (`/admin/settings`), `/api/health`, `WorkerLicenseVerifier` (cache 24h + offline grace 30 ngày), Cloudflare License Worker (`apps/license-worker`), production `Dockerfile` + `docker-compose.prod.yml` + `Caddyfile`, Provisioner CLI (`packages/provisioner` — F1 7 bước & F5 archive/restore), backup/restore scripts.
- ⏳ M3 (kế tiếp): ops dashboard, deploy waves, đóng gói bán hàng.

## Tài liệu

| File | Nội dung |
|---|---|
| `docs/superpowers/specs/2026-12-29-middle-path-design.md` | **Design doc chính thức** (đã duyệt) |
| `docs/superpowers/plans/2026-12-29-m1-core-render-rsvp.md` | Plan M1 (14 task) |
| `docs/superpowers/plans/2026-12-29-m2a-product-features.md` | Plan M2a (13 task) — media, og-image, 12 mẫu, magic link, site đại lý |
| `docs/superpowers/plans/2026-12-29-m2b-infra-provision-ops.md` | Plan M2b (6 task) — branding settings, license worker, Docker/Caddy, provisioner F1/F5, backup/restore |
| `docs/research/` | Research thị trường (prowedding/CineLove/giá), kiến trúc A1/A2, deep-dive đường giữa, patterns review |
| `docs/research/a1-a2-diagrams.html` | Diagram luồng tiền A1/A2 (mở bằng trình duyệt) |

## Chạy dự án (dev, Windows PowerShell)

Yêu cầu: Node ≥ 22, pnpm 9 (`npm i -g pnpm`), không cần Docker (Postgres nhúng chạy cổng 5433).

```powershell
pnpm install
pnpm --filter web db:start            # Postgres nhúng (chạy nền, giữ cửa sổ)
pnpm --filter web db:migrate          # tạo schema (chạy lần đầu + khi có migration mới)
pnpm --filter web db:verify           # kiểm tra đủ 10 bảng

Copy apps/web/.env.local.example → apps/web/.env.local (đã có giá trị dev mặc định)
pnpm --filter web exec tsx scripts/create-admin.ts   # tạo admin từ ADMIN_EMAIL/ADMIN_PASSWORD trong .env.local
pnpm --filter web exec tsx scripts/seed-demo.ts      # 3 thiệp demo + guest links
pnpm dev                              # http://localhost:3000 — admin tại /admin
```

Kiểm thử:

```powershell
pnpm test                              # unit (in-memory, không cần DB)
pnpm --filter web test:contract        # contract trên Postgres thật (cần $env:TEST_DATABASE_URL + db:start)
pnpm lint; pnpm typecheck
pnpm e2e                               # Playwright smoke (cần db:start đang chạy)
```

Lệnh DB khác: `db:start` · `db:migrate` · `db:verify` · `db:create` (tạo database lần đầu). Migration sinh bằng `pnpm --filter web exec drizzle-kit generate --name <tên>` rồi `db:migrate` (không dùng `db:push` — lỗi silent trên máy hiện tại).

## Kiến trúc (tóm tắt)

- `packages/core` — hexagonal domain, cấm import framework (ESLint chặn): entities, value objects, ports, use cases, AccessPolicy (license lapsed → khách vẫn xem + RSVP tới hết lễ +7 ngày, admin bị khóa).
- `apps/web` — Next.js 15 per-agency instance; composition.ts là nơi duy nhất new adapter; Drizzle + Postgres DB-per-tenant; template = JSON config + React renderer (`packages/templates`).
- Guest link `?g=` ký HMAC: hiện tên khách, ghi "đã mở thiệp", RSVP latest-wins theo guest (chốt số bàn không đếm kép).
- Chi tiết đầy đủ: design doc mục 6; quyền chọn multi-tenant (A1) mở bằng adapter `agency_id` có sẵn.

## Git

Owner tự init/commit/push — executor không commit (chính sách dự án).
