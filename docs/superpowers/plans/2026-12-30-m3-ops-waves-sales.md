# M3 Implementation Plan — Ops Dashboard, Deploy Waves (F6) & Go-to-Market Sales Pack

**Goal:** Hoàn thiện milestone M3 (design doc mục 8-F6, 11): điều phối triển khai theo làn sóng (`deploy --wave canary|20|100` + `rollback`), **Ops Dashboard** (`apps/ops`) quản lý tập trung các đại lý/license/healthcheck, và bộ tài liệu bán hàng & hợp đồng mẫu cho pilot.

---

### Task 1: Deploy Waves & Rollback (`packages/provisioner` — Flow F6)
- Create `packages/provisioner/src/deploy-waves.ts` (`selectWaveTargets`, `deployWave` tự động dừng khi fail `/api/health`, `rollbackWave`).
- Create `packages/provisioner/src/deploy-waves.test.ts` (unit tests đầy đủ cho canary/20/100, abort khi health fail, rollback).
- Wire lệnh `deploy` và `rollback` vào `packages/provisioner/src/cli.ts`.

### Task 2: Ops Dashboard (`apps/ops`)
- Control plane web app (Next.js 15 + Tailwind v4, chạy độc lập trên cổng `3001`):
  - Danh sách đại lý (`agencyId`, tên studio, domain, gói Base/Pro, trạng thái license, ngày hết hạn, image tag, trạng thái health).
  - Form thêm đại lý vào registry + hành động gia hạn (+1 năm), chuyển `lapsed`/`archived`/`active` (đồng bộ sang `apps/license-worker` khi có env `LICENSE_WORKER_URL` + `LICENSE_ADMIN_TOKEN`, hoặc JSON local file ở dev).
  - Nút kiểm tra `/api/health` đồng loạt & giao diện kích hoạt Deploy Wave dry-run/live.
  - Bảo vệ bằng `OPS_ADMIN_TOKEN` (hoặc dev default) + unit tests cho ops store (`apps/ops/src/lib/store.test.ts`).

### Task 3: Bộ tài liệu đóng gói bán hàng (`docs/sales/`)
- `docs/sales/01-bang-gia-va-goi-dai-ly.md` (Base 6,9tr / Pro 12,9tr, duy trì 2,4tr/năm, chính sách pilot −40%, add-on & kinh tế đơn vị).
- `docs/sales/02-hop-dong-mau-dai-ly.md` (hợp đồng dịch vụ B2B 7 điều khoản theo deep-dive).
- `docs/sales/03-kich-ban-demo-va-chao-ban.md` (kịch bản demo 15 phút + xử lý 3 phản đối phổ biến).

### Task 4: Cổng nghiệm thu M3
- `pnpm test`, `pnpm typecheck`, `pnpm lint`, `pnpm --filter web build`, `pnpm --filter @wedding/ops build` đều xanh 100%.
- Cập nhật `README.md`.
