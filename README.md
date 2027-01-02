# wedding-invite-platform

Nền tảng SaaS thiệp cưới điện tử bán cho **đại lý** (studio cưới / tiệm in). Mô hình đã chốt: **đường giữa** — mỗi đại lý một instance riêng trên hạ tầng nền tảng, cấp phát tự động; đại lý tự quản toàn bộ nội dung. Doanh thu: setup một lần + duy trì năm.

## Trạng thái

- **Đợt 1 (01/01/2027):** nội dung thiệp chung cho mọi mẫu, nháp và xuất bản, link xem thử cho cặp đôi, kho ảnh, link riêng từng khách, mẫu Khối màu. Kết quả và phần chưa kiểm tra: `docs/superpowers/plans/2027-01-01-dot-1-nen-tang.md`.
- **Đợt 2 (01/01/2027):** dịch vụ trung tâm giữ gói và quyền dùng mẫu, site chính để quản lý đại lý, website đại lý theo bản thiết kế đã duyệt, trang thiệp mẫu. Kết quả: `docs/superpowers/plans/2027-01-01-dot-2-goi-va-website.md`.
- **Đợt 3 (01/01/2027):** năm mẫu còn lại: Thư son, Xếp lớp, Một nét, Song hành, Chạm. Mẫu mới nằm ở trạng thái nháp cho đến khi mở bán ở site chính. Kết quả: `docs/superpowers/plans/2027-01-01-dot-3-nam-mau-con-lai.md`.
- **Đợt 4 (01/01/2027):** khách hỏi từ thiệp và website, nhắc khách chưa trả lời, báo cáo tháng. Kết quả: `docs/superpowers/plans/2027-01-01-dot-4-khach-hoi-nhac-bao-cao.md`. Site đã có dữ liệu cần chạy `db:migrate`.
- **Đợt 5 (01/01/2027):** kho mẫu bán lẻ, duyệt đơn mua, lượt tặng mẫu theo gói, bộ sưu tập. Kết quả: `docs/superpowers/plans/2027-01-01-dot-5-kho-mau-ban-le.md`. Cần áp `0002` ở dịch vụ trung tâm trước (`wrangler d1 migrations apply`), rồi chạy `db:migrate` ở từng site.
- **Mẫu và màn hình cũ** (18 mẫu demo, trang `/sua`) đã chuyển vào `packages/templates/demo-cu/`, không còn chạy.
- Lộ trình: `docs/LO-TRINH-RESEARCH-DEN-RELEASE.md`. Kiến trúc: `docs/KIEN-TRUC-HE-THONG.md`.

## Tài liệu

| File | Nội dung |
|---|---|
| `docs/superpowers/specs/2026-12-29-middle-path-design.md` | **Design doc chính thức** (đã duyệt) |
| `docs/superpowers/plans/2026-12-29-m1-core-render-rsvp.md` | Plan M1 (14 task) |
| `docs/superpowers/plans/2026-12-29-m2a-product-features.md` | Plan M2a (13 task) — media, og-image, 12 mẫu, magic link, site đại lý |
| `docs/superpowers/plans/2026-12-29-m2b-infra-provision-ops.md` | Plan M2b (6 task) — branding settings, license worker, Docker/Caddy, provisioner F1/F5, backup/restore |
| `docs/superpowers/plans/2026-12-30-m3-ops-waves-sales.md` | Plan M3 (4 task) — Deploy Waves F6, Ops Dashboard (`apps/ops`), bộ tài liệu bán hàng |
| `docs/sales/` | Bảng giá đại lý, khung hợp đồng mẫu 7 điều khoản, kịch bản demo 15 phút |
| `docs/research/` | Research thị trường (prowedding/CineLove/giá), kiến trúc A1/A2, deep-dive đường giữa, patterns review |
| `docs/research/a1-a2-diagrams.html` | Diagram luồng tiền A1/A2 (mở bằng trình duyệt) |

## Chạy dự án (dev, Windows PowerShell)

Yêu cầu: Node ≥ 22, pnpm 9 (`npm i -g pnpm`), không cần Docker (Postgres nhúng chạy cổng 5433).

```powershell
pnpm install
pnpm --filter web db:start            # Postgres nhúng (chạy nền, giữ cửa sổ)
pnpm --filter web db:migrate          # tạo schema (chạy lần đầu + khi có migration mới)
pnpm --filter web db:verify           # kiểm tra đủ bảng

Copy apps/web/.env.local.example → apps/web/.env.local (đã có giá trị dev mặc định)
pnpm --filter web db:seed              # studio mẫu, tài khoản từ .env.local, một thiệp và 3 khách
pnpm dev                              # http://localhost:3000 — admin tại /admin
```

Chạy thêm site chính và dịch vụ trung tâm trên máy:

```powershell
# apps/ops/.env.local cần: CENTRAL_URL=http://127.0.0.1:8787, CENTRAL_ADMIN_TOKEN, OPS_ADMIN_TOKEN (từ 16 ký tự), SITE_PROTOCOL=http
$env:ADMIN_API_TOKEN="<giống CENTRAL_ADMIN_TOKEN>"; pnpm --filter @wedding/license-worker dev   # cổng 8787
pnpm --filter @wedding/ops dev                                                                     # http://localhost:3001
```

Site đại lý hỏi quyền ở trung tâm khi có `LICENSE_WORKER_URL` và `LICENSE_KEY`. Không có hai biến này thì dùng `LICENSE_STATUS` và mở mọi mẫu, chỉ để phát triển.

Kiểm thử:

```powershell
pnpm test                              # unit (in-memory, không cần DB)
pnpm --filter web test:contract        # contract trên Postgres thật (cần $env:TEST_DATABASE_URL + db:start)
pnpm lint; pnpm typecheck
pnpm e2e                               # trọn luồng trên bản build, cơ sở dữ liệu riêng (cần db:start đang chạy)
node e2e/chup-mau.mjs <địa chỉ> <mẫu>…  # chụp lại ảnh giới thiệu mẫu, cần ADMIN_EMAIL và ADMIN_PASSWORD
```

Lệnh DB khác: `db:start` · `db:migrate` · `db:verify` · `db:create` (tạo database lần đầu). Migration sinh bằng `pnpm --filter web exec drizzle-kit generate --name <tên>` rồi `db:migrate` (không dùng `db:push` — lỗi silent trên máy hiện tại).

## Kiến trúc (tóm tắt)

- `packages/core` — hexagonal domain, cấm import framework (ESLint chặn): entities, value objects, ports, use cases, AccessPolicy (license lapsed → khách vẫn xem + RSVP tới hết lễ +7 ngày, admin bị khóa).
- `apps/web` — Next.js 15 per-agency instance; composition.ts là nơi duy nhất new adapter; Drizzle + Postgres DB-per-tenant; mẫu thiệp dựng trên máy chủ (`packages/templates`), cùng dùng một nội dung (`shared-kernel/content.schema.ts`).
- Link khách `?k=` 10 ký tự ngẫu nhiên: hiện tên khách, ghi giờ mở, câu trả lời sau thay câu trước.
- Chi tiết đầy đủ: design doc mục 6; quyền chọn multi-tenant (A1) mở bằng adapter `agency_id` có sẵn.

## Máy chủ

Một máy chủ có một cổng vào và một PostgreSQL chung, mỗi đại lý một site. Chưa chạy trên máy chủ thật.

Làm theo từng bước ở `docs/TRIEN-KHAI-MAY-CHU-THU.md`: trung tâm trên Cloudflare, máy chủ, tạo site, kiểm tra, sao lưu, cập nhật.

Tên miền trỏ thẳng về máy chủ, không bật proxy của Cloudflare, để đếm đúng lượt gửi theo từng khách.

## Git

Owner tự init/commit/push — executor không commit (chính sách dự án).
