# Design doc — wedding-invite-platform: Đường giữa (per-agency instance)

- Bản mới hơn, chờ duyệt: [kiến trúc hệ thống](../../KIEN-TRUC-HE-THONG.md) thay một phần mục 6.1, 6.7
- Ngày: 2026-12-29
- Trạng thái: Draft — chờ builder check rồi phê duyệt
- Phạm vi: MVP 6–10 tuần, solo dev + AI
- Tài liệu nền: `docs/research/` (market research, A1/A2 discussion, deep-dive đường giữa, patterns review), `docs/research/a1-a2-diagrams.html`

## 1. Intent & lý do

Xây nền tảng thiệp cưới điện tử bán cho **đại lý** (studio cưới / tiệm in tỉnh). Mỗi đại lý mua một **website riêng** = một instance cách ly trên hạ tầng của chủ nền tảng; đại lý **tự quản 100% nội dung và khách** (tạo thiệp, ghi tên khách, RSVP, branding). Doanh thu: **phí setup một lần + duy trì năm**.

Vì sao hướng này (chi tiết trong research):
- prowedding.vn chứng minh đại lý VN mua "website riêng" nhưng sản phẩm là WordPress nhân bản thủ công — update/bảo mật rải rác, không dashboard tập trung
- CineLove chứng minh engine SaaS thiệp cưới khả thi ở VN nhưng thuần B2C, không có tầng đại lý
- Khoảng trống: sản phẩm SaaS chất lượng đóng gói theo mô hình "website riêng" — chưa ai chiếm
- Đường giữa dùng chung engine với A1 (multi-tenant portal, mở sau) — là bước đệm doanh thu, không phải ngõ cụt

## 2. Goals / Non-goals / Anti-goals

**Goals (đo được):**
- G1 — Cấp phát đại lý mới hoàn toàn tự động ≤ 5 phút từ một lệnh; bàn giao trong ngày ký
- G2 — Đại lý tự quản 100% thao tác hằng ngày; chủ nền tảng không đụng tay vào nội dung
- G3 — Khách mời mở thiệp qua link Zalo: SSR og-tag riêng từng cặp, Lighthouse mobile ≥ 90
- G4 — Update nền tảng lan sóng (canary → 20% → 100%), rollback = redeploy tag cũ
- G5 — Mọi use case test unit với in-memory adapter, không cần DB/Docker
- G6 — `agencyId` là field của entity + tham số port: chuyển multi-tenant sau này chỉ đổi adapter

**Non-goals (MVP):** multi-tenant shared mode · self-serve đăng ký/thanh toán online · payment gateway tự động · editor kéo-thả (chỉ chọn mẫu + sửa nội dung + preset) · ví quà tặng rút tiền · đa ngôn ngữ · custom domain self-serve · tầng B2C freemium.

**Anti-goals (thất bại dù kỹ thuật chạy):** đại lý phải nhờ chủ nền tảng để vận hành hằng ngày · thiệp đã gửi bị ngắt giữa mùa cưới vì hết hạn · dữ liệu đại lý không xuất được.

## 3. Constraints

- Solo dev + AI; dev trên Windows (Docker qua WSL2), deploy Linux VPS
- Hạ tầng ≤ 1,5 triệu VND/tháng ở quy mô ≤ 10 đại lý
- Stack theo kỹ năng hiện có: TypeScript · Node · React · Vitest
- Khách mời nhận link qua Zalo/Messenger → og-tag là yêu cầu cứng
- Thanh toán VN: chuyển khoản, theo dõi thủ công ở MVP
- Git: chủ dự án tự commit/push

## 4. Approaches đã cân nhắc

| Approach | Trade-off | Kết luận |
|---|---|---|
| A1 — Multi-tenant SaaS portal, subscription/credit | Dữ liệu tập trung + hàng rào cao nhất; sales cycle dài, khó chốt đại lý đầu tiên ở VN | **Hoãn** — mở khi ≥ 10–30 đại lý, trên cùng engine |
| A2 — Song song B2C freemium + đại lý | Ceiling cao nhất; support/marketing gấp đôi, xung đột kênh | Bỏ khỏi MVP |
| **Đường giữa — per-agency instance, fee một lần + duy trì năm** | Cash sớm, khớp tâm lý mua VN; mất dữ liệu tập trung | **CHỌN** |
| B — Đại lý tự host (WordPress/license) | Bị khóa vào WP/PHP; support địa ngục; mất leverage update | Bỏ |
| C — Hybrid hai hệ (SaaS + generator) | Nặng vận hành nhất | Bỏ |

Chi tiết kinh tế hai phương án: `docs/research/2026-12-29-middle-path-deep-dive.md`.

## 5. Mô hình kinh doanh → ràng buộc hành vi sản phẩm

- **Base 6,9 triệu:** 12 mẫu có sẵn, logo/màu riêng, domain riêng, panel đại lý, training 1 buổi
- **Pro 12,9 triệu:** Base + 2 mẫu thiết kế riêng (độc quyền đại lý), email domain, SLA 8h
- **Duy trì năm 2,4 triệu:** hosting + backup hằng đêm + update + SSL
- **Hết hạn:** read-only 30 ngày → archive + giữ data 12 tháng → restore bằng 1 lệnh
- **Điều khoản "không đứt thiệp":** thiệp đã publish vẫn mở cho khách mời (kể cả nhận RSVP) tới hết ngày cưới, kể cả khi đại lý trễ gia hạn
- **Ưu tiên của điều khoản trên mọi mốc thời gian (từ builder check):** `archive` bị HOÃN chừng nào còn invitation published có weddingDate trong tương lai (+7 ngày sau lễ cuối cùng); mốc 30 ngày read-only chỉ dẫn tới archive khi không còn thiệp sống
- **Hạn mức theo gói (call của builder check, con số chỉnh được):** dung lượng media Base 15GB / Pro 40GB — chặn lúc upload qua `MediaStorage` + use case (vượt → gợi ý nâng gói, KHÔNG chặn serving); số thiệp không giới hạn

Hệ thống bắt buộc cài đặt được: `LicenseStatus` + `AccessPolicy` tập trung một nơi.

## 6. Kiến trúc hệ thống

### 6.1 Tổng thể

```
                    Cloudflare (DNS proxy · CDN · WAF free)
                                   │
                     Caddy trên VPS — TLS on-demand theo domain
                                   │
  VPS (bắt đầu 1 con 8GB) ─────────┼───────────────────────────
  ┌──────────────┬─────────────┬───┴──────────┬───────────────┐
  │ app-<agency1>│ app-<agency2>│ app-demo     │ Uptime Kuma   │
  │ container    │ container    │ (canary)     │ health /healthz│
  └──────┬───────┴──────┬───────┴─────┬────────┴───────────────┘
         └──────────────┼─────────────┘
          ┌─────────────▼──────────────────────┐
          │ PostgreSQL — mỗi agency 1 DB riêng │── pg_dump 03:00 ─▶ restic ─▶ Cloudflare R2
          └────────────────────────────────────┘
  License server: Cloudflare Worker — instance phone-home 1 tuần/lần
  Provisioner CLI: npm run provision | deploy --wave | archive | restore
```

### 6.2 Stack (đã chốt)

| Thành phần | Chọn | Lý do chính |
|---|---|---|
| Instance app | Next.js App Router, `output: standalone` | SSR og-tag + marketing SEO + admin trong 1 framework; khách mời 95% vào từ Zalo mobile |
| DB | PostgreSQL, **mỗi agency một database** trên cùng server Postgres; Drizzle ORM | Cách ly vật lý dữ liệu; migration idempotent chạy lúc boot |
| Ảnh | sharp: resize + WebP variants lúc upload; og-image composite theo cặp | Nén ảnh cưới (50–200MB/cặp); og-image riêng mỗi thiệp |
| Storage | Disk VPS + restic → R2 hằng đêm; port `MediaStorage` cho phép đổi sang R2 trực tiếp sau | Backup bắt buộc ra ngoài VPS |
| TLS/DNS | Cloudflare API + Caddy on-demand TLS | Thêm đại lý không đụng tay cấu hình |
| Auth | Session cookie HttpOnly + Argon2id, hand-roll tối giản; cặp đôi dùng magic link (không tài khoản) | 1 loại user/instance |
| License | Signed key, phone-home tuần/lần (CF Worker), offline grace 30 ngày | Kiểm soát gia hạn mà không chết khi trung tâm lỗi |
| Monitor | Uptime Kuma + `/healthz` | Đủ cho ≤ 40 instance |
| CI/CD | GitHub Actions → GHCR → provisioner deploy theo làn sóng | Canary trước, rollback rẻ |
| Billing | Thủ công: chuyển khoản + bảng theo dõi gia hạn trong ops app | 20 đại lý quản tay được |
| Test | Vitest (in-memory adapters) + Playwright smoke | G5 |

### 6.3 Monorepo

```
wedding-invite-platform/
├── apps/
│   ├── web/            # instance app (Next.js) — 1 image, chạy cho N đại lý
│   ├── provisioner/    # CLI: provision | deploy --wave | archive | restore
│   └── ops/            # dashboard chủ nền tảng: tenants, license, hạn gia hạn, health
├── packages/
│   ├── core/           # hexagonal domain core (mục 6.4)
│   ├── templates/      # kho mẫu: React renderer + JSON config
│   └── ui/             # component chung
├── infra/              # docker-compose.yml, Caddyfile, backup/restore scripts
└── docs/
```

### 6.4 Bounded contexts & hexagonal core (đã chuẩn hóa qua Clean/Hex/DDD review)

Năm bounded context, modular monolith:

| Context | Nội dung | Vai trò |
|---|---|---|
| `invitation` | Couple, Invitation, Guest | Core domain |
| `guest-response` | Rsvp, Wish, ViewEvent — append-only | Core, tách khỏi Invitation |
| `agency` | AgencyProfile, AdminUser, session | Supporting |
| `licensing` | LicenseVerifier + AccessPolicy | Supporting |
| PlatformOps | provisioner + ops (ngoài instance) | Hệ riêng, ghép qua shared kernel |

Cấu trúc `packages/core/src/`: `invitation/{entities,value-objects,ports,use-cases}` · `guest-response/{ports,use-cases}` · `agency/ports` · `licensing/{ports,policy}` · `shared-kernel/{template-config.schema.zod, license-token, agencyId}`.

**Quy tắc dependency (CI enforce bằng ESLint boundaries):**

| Layer | Được import |
|---|---|
| core | chỉ core + shared-kernel (cấm next/drizzle/sharp/zod ngoài shared-kernel) |
| adapters | core |
| apps/web | tất cả — route handler/server action chỉ làm: parse (Zod) → gọi use case → map response |

Composition root duy nhất: `apps/web/src/composition.ts`. Zod chỉ xuất hiện ở mép (DTO HTTP) và shared-kernel (template config); invariant domain nằm trong constructor value objects.

### 6.5 Aggregates & invariants

- **Invitation (root):** config + guests + `events[1..3]` (label, datetime, location — hỗ trợ lễ hai nhà từ đầu, call của builder check). Invariant: `slug` unique theo agency (kiểm qua port), `WeddingDate` là ngày lịch hợp lệ (không chặn publish cho ngày quá khứ — cho phép xuất muộn), publish yêu cầu tên 2 người + **ít nhất 1 event hoàn chỉnh**.
- **AgencyProfile (root):** branding hợp lệ; chỉ bật template tồn tại trong registry.
- **RSVP/Wish/ViewEvent — cố ý không thuộc aggregate Invitation:** append-only, không invariant chéo ngoài "yêu cầu hợp lệ". `SubmitRsvp` rate-limit rồi xử lý: có guest token → **latest-wins** (update response cũ của guest đó, không đếm kép); vô danh → append nhãn "khách lạ" (không gộp). `invitation_summary` đếm guest unique đã trả lời — đầu vào cho "chốt số bàn". Không event bus ở MVP.
- **Wish có kiểm duyệt (call của builder check):** `approved` mặc định false — tường lời chúc chỉ render bài đã duyệt; admin có toggle auto-approve. RSVP không qua duyệt.

### 6.6 Ports chính

```ts
interface InvitationRepository {
  bySlug(slug: Slug, agencyId: AgencyId): Promise<Invitation | null>
  byId(id: InvitationId): Promise<Invitation | null>
  save(inv: Invitation): Promise<void>
  listForAdmin(agencyId: AgencyId): Promise<InvitationSummary[]>
}
interface GuestResponseRepository { append(resp: GuestResponse): Promise<void> }
interface AgencyProfileRepository { get(): Promise<AgencyProfile>; save(p: AgencyProfile): Promise<void> }
interface MediaStorage { put(key: string, buf: Buffer, meta: MediaMeta): Promise<void>; url(key: string): string }
interface LicenseVerifier { status(): Promise<LicenseStatus> }   // active | grace | lapsed | archived
interface RateLimiter { allow(key: string, limit: number, windowMs: number): Promise<boolean> }
interface Notifier { send(to: string, subject: string, body: string): Promise<void> } // email MVP; Zalo sau
interface Clock { now(): Date }
```

`agencyId` xuất hiện trong chữ ký port — instance standalone đọc `AGENCY_ID` từ env. Adapters: DrizzleInvitationRepository, SharpMediaStorage, WorkerLicenseVerifier (fetch + cache 24h), SystemClock, InMemoryRateLimiter (MVP), SmtpNotifier.

### 6.7 Template system

- Template = **JSON config** (sections, colors, fonts, music, media slots) validate bằng Zod schema trong `shared-kernel` + React renderer trong `packages/templates`. Thêm mẫu = thêm JSON + component, không đổi core.
- Registry MVP: 12 mẫu, phủ phong cách: cổ điển, hiện đại, Korea, cổ trang, lãng mạng, sang trọng (theo danh mục thị trường trong research).
- Bật/tắt mẫu theo gói qua `AgencyProfile.enabledTemplates`.
- **Nhạc nền (call của builder check):** chỉ thư viện royalty-free đóng gói sẵn theo mẫu — KHÔNG cho upload nhạc ở MVP (rủi ro bản quyền nằm trên hạ tầng nền tảng); upload xem xét phase 2.
- **Trang công khai của site đại lý: 5 trang cố định** (Trang chủ · Mẫu thiệp · Cặp đôi opt-in · Bảng giá · Liên hệ), nội dung sửa trong admin; blog phase 2 (chi tiết mục 15).
- Og-image: sharp composite (ảnh đại diện + tên cặp + ngày) tạo lúc publish, cache tại `/og/[slug].png`.

### 6.8 License & AccessPolicy

```
LicenseStatus: active → grace (offline ≤30d, vẫn active) → lapsed (quá hạn gia hạn) → archived
AccessPolicy.decide(status, clock) quyết định:
  lapsed  → marketing site hiện banner gia hạn; thiệp published + RSVP vẫn hoạt động
            tới hết weddingDate của từng thiệp; admin panel read-only
  archived → container dừng (provisioner archive: dump DB + tar media → R2)
```

Chính sách này là business rule trong core (`licensing/policy`) — middleware web chỉ hỏi policy.

## 7. Data model (bảng chính, Drizzle; chi tiết DDL để builder)

Tất cả bảng có `agency_id` (const từ env ở instance standalone — chuẩn bị cho merge):

- `agency_profile` (agency_id PK, name, logo_key, brand_colors jsonb, enabled_templates text[], domain, plan, license_key)
- `admin_users` (id, agency_id, email unique, password_hash argon2id, created_at)
- `couples` (id, agency_id, bride_name, groom_name, wedding_date, contact)
- `invitations` (id, agency_id, couple_id, slug — unique(agency_id, slug), template_id, config jsonb, status draft|published, published_at)
- `guests` (id, agency_id, invitation_id, display_name, sort_order, link_token_hash unique, first_opened_at) — link cá nhân hoá ký token per-guest: hiện tên khách + ghi nhận "đã mở thiệp" (tính năng premium đã hứa trong MVP keep-list)
- `guest_responses` (id, agency_id, invitation_id, guest_id null, type rsvp|wish, attending bool null, party_size int 0–10, sender_name, message text, approved bool default false, ip_hash, created_at)
- `couples` bổ sung `events jsonb` — mảng 1–3 event (label, datetime, location), đồng bộ invariant mục 6.5
- `view_events` (agency_id, invitation_id, day date, count) — gộp theo ngày, upsert counter
- `invitation_summary` (invitation_id PK, rsvp_yes, rsvp_no, wishes, views)
- `media_assets` (id, agency_id, invitation_id, key, mime, w, h, bytes, variants jsonb)
- `licenses` (agency_id PK, key, plan, issued_at, expires_at, status)
- `site_pages` (agency_id, page_key trong {home, templates, couples, pricing, contact}, content jsonb) — nội dung 5 trang công khai, sửa trong admin

Index chính: `invitations(agency_id, slug)` unique · `guest_responses(invitation_id, created_at)` · `guests(invitation_id)`.

## 8. Flows chính

- **F1 Provision** (1 lệnh, <5 phút): `db:create` → `app:deploy` (docker compose + env TENANT) → `dns:ssl` (CF API; Caddy on-demand cert khi propagate) → `seed:content` (12 template + trang bán mặc định) → `license:issue` (Worker KV) → `invite:admin` (Notifier gửi link đặt mật khẩu) → `monitor:enroll` (Kuma).
- **F2 Tạo & xuất thiệp:** admin đăng nhập → tạo couple → chọn template → nhập nội dung + upload ảnh (sharp variants) → preview → Publish (invariant check + og-image).
- **F3 Khách mời:** mở `/thiep/[slug]` hoặc guest link ký token `?g=...` (SSR + og; token hợp lệ → hiện tên khách + ghi `first_opened_at`) → xem sections/nhạc thư viện/tường lời chúc đã duyệt → gửi RSVP hoặc wish (wish vào hàng chờ duyệt) → view event; rate limit per ip_hash.
- **F4 Cặp đôi sửa nội dung (đã bỏ ngày 31/12/2026, xem F06 trong [phạm vi](../../PHAM-VI-BAN-DAU.md)):** magic link có hạn (TTL builder quyết định, gợi ý 30 ngày) → chỉnh content fields, không đụng cấu trúc.
- **F5 Renewal/lapse:** expires → AccessPolicy lapsed → 30 ngày → `archive` (dump + tar → R2 → dừng container); `restore` từ archive = 1 lệnh.
- **F6 Deploy wave:** CI build → GHCR → `deploy --wave canary|20|100`; migration idempotent chạy lúc boot từng instance; rollback = redeploy tag cũ.

## 9. Kiến trúc test (biên làm đúng)

| Mức | Nội dung | DB/Docker |
|---|---|---|
| Use-case unit (Vitest, in-memory repo) | slug trùng bị chặn · Publish invariant · SubmitRsvp rate-limit/token · AccessPolicy mọi trạng thái | Không |
| Value-object | Slug, WeddingDate, BrandTokens — dữ liệu xấu chết ở biên | Không |
| Contract test Drizzle | Postgres thật, 1 lần/PR trong CI | CI only |
| Playwright smoke | render 3 mẫu + submit RSVP + og-tag snapshot | CI/E2E |
| Boundary lint | core import next/drizzle/sharp → CI fail | Không |

## 10. Vận hành & chi phí

| Giai đoạn | Hạ tầng | Chi phí/tháng (ước tính) |
|---|---|---|
| ≤ 10 đại lý | 1 VPS 8GB + R2 + Worker free | ~1,2–1,5 triệu VND |
| ≤ 30 | 1–2 VPS 16GB | ~2,5–4 triệu |
| > 40 | tách DB server, bật multi-tenant adapter | đánh giá lại |

Backup: pg_dump hằng đêm + restic → R2; khôi phục SLA nội bộ 24h. Không hứa uptime % với đại lý ở giai đoạn pilot.

## 11. Build order đề xuất (3 milestone)

- **M1 (tuần 1–3):** `packages/core` (entities, VOs, ports, use cases, AccessPolicy) + web skeleton: admin auth, tạo/publish invitation, render 3 mẫu đầu, RSVP flow — use-case in-memory tests xanh.
- **M2 (tuần 4–6):** đủ 12 mẫu, branding, magic link cặp đôi, og-image pipeline, provisioner (F1 đủ 7 bước), Caddy/CF, license worker, backup/restore chạy thật trên VPS.
- **M3 (tuần 7+):** ops dashboard, deploy waves, demo agency đóng gói + tài liệu bán (giá, hợp đồng — theo deep-dive).

## 12. Success criteria

1. `npm test` xanh toàn bộ use-case + VO in-memory; boundary lint xanh
2. Provision 1 instance demo trên VPS thật từ 0 → live < 5 phút
3. Lighthouse mobile ≥ 90 cho trang thiệp mẫu; og-tag snapshot đúng ảnh + tên cặp
4. Playwright smoke: RSVP submit hiển thị trong admin dashboard
5. Restore archive thành công (chạy thử 1 lần trước khi chào đại lý đầu)

## 13. Phần còn mở cho builder (quyền tự quyết, không cần hỏi lại)

- DDL chi tiết Drizzle + naming; session cookie chi tiết (HttpOnly, SameSite=Lax, TTL)
- RateLimiter MVP: token bucket in-memory (đủ) hay Postgres-based
- Magic link TTL (gợi ý 30 ngày) và cơ chế thu hồi
- Thiết kế thẩm mỹ 12 mẫu (ràng buộc chỉ là số lượng + phủ phong cách mục 6.7)
- CLI surface chính xác của provisioner (tên lệnh/flags)
- UI admin specifics theo design tokens của `packages/ui`
- Og-image cache invalidation khi republish

## 14. Phụ lục — quyết định đã loại trừ (để không mở lại)

- Không WordPress/PHP ở bất kỳ thành phần nào
- Không ví quà tặng rút tiền thật (QR chuyển khoản trực tiếp của chủ nhà)
- Không drag-drop editor ở MVP
- Không hứa uptime %/SLA số với đại lý pilot
- Không dùng chung DB cho các agency (DB-per-tenant là bản chất của mô hình đã chốt)

## 15. Quyết định của chủ dự án (sinh ra từ builder check — ĐÃ CHỐT 2026-12-29)

1. **Bộ trang công khai của site đại lý:** 5 trang cố định cấu trúc, nội dung sửa trong admin — Trang chủ · Mẫu thiệp (tự sinh từ `enabledTemplates`) · Cặp đôi (opt-in showcase per thiệp) · Bảng giá · Liên hệ. Blog để phase 2.
2. **Chính sách domain:** provision tạo subdomain `ten.<platform-domain>` live ngay trong 5 phút; custom domain là giai đoạn 2 — đại lý trỏ NS về zone Cloudflare của nền tảng (thủ công 1 lần phía họ), mọi bước phía nền tảng vẫn tự động. G1 ("provision < 5 phút") đo trên subdomain.

## 16. Quyết định M2 (2026-12-29, sau review đối chiếu CineLove/Thiệp Online + skill catalog)

1. **Tailwind v4 + shadcn/ui chỉ cho mặt hàng mới của M2** (5 trang site đại lý + revamp admin). `packages/templates` **giữ inline style theo theme config** — thiệp là dữ liệu-driven, không phụ thuộc utility class; không rewrite UI M1.
2. **Motion** (React) làm thư viện animation chính cho 12 mẫu cinematic (fade/slide/petal-fall/countdown); CSS-first cho hiệu ứng đơn giản; load-on-demand, giữ Lighthouse mobile ≥ 90. GSAP defer.
3. **Editor kéo-thả (Puck/Craft/dnd-kit) tiếp tục defer** — mô hình đại lý nhập qua form; đánh thức chỉ khi quyết làm B2C editor.
4. **Reject:** Supabase Auth (per-instance chỉ 1 admin), Vercel/Netlify (mâu thuẫn per-instance container + VN latency — giữ VPS + Cloudflare), Stripe (payOS/SePay khi tới tự động hoá — M3+).
5. **Quota media 15/40GB** implement ở M2 cùng tính năng upload (M1 deferred vì chưa có đường upload).
6. Nhạc nền: thư viện royalty-free đóng gói (3–5 track), `musicKey` bắt đầu render `<audio>`.
7. Magic link cặp đôi (F4) vào M2: cặp đôi chỉ sửa được nội dung (intro/story/gallery), không đụng events/publish.
