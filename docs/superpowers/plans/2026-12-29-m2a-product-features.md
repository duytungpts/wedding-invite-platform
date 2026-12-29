# M2a Implementation Plan — Media, Og-image, 12 Templates, Magic Link, Site Đại Lý

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** M2a của design doc — hoàn thiện sản phẩm trên instance: media upload (sharp + quota), og-image composite, 12 mẫu cinematic (Motion), nhạc thư viện, magic link cặp đôi, 5 trang công khai site đại lý (Tailwind+shadcn, nội dung sửa trong admin).

**Architecture:** Giữ nguyên kiến trúc M1 (hexagonal core + adapters ở apps/web + composition root). Mới: `MediaStorage` adapter thật (disk + sharp), quota theo env per-instance, contact_leads table + invitations.showcase flag, Tailwind v4 scoped cho mặt hàng mới, Motion dynamic import trong `packages/templates`.

**Tech Stack:** Giữ M1 + `sharp` · `motion` (React) · `Tailwind CSS v4` (@tailwindcss/postcss) · `shadcn/ui` (chỉ admin-v2 + site routes)

**Spec:** `docs/superpowers/specs/2026-12-29-middle-path-design.md` (mục 5, 6.7, 8-F2/F4, 15, 16)

## Global Constraints

- Executor **KHÔNG commit/push** — owner tự commit ở cuối mỗi task (repo đã có: master + develop; làm việc trên `develop`).
- Lệnh chạy PowerShell tại repo root `D:\Project\wedding-invite-platform` (Vitest cần cwd `D:\` hoa); không dùng `&&`.
- Boundary: `packages/core` cấm `next`/`drizzle-orm`/`sharp`/`motion`; `zod` chỉ trong shared-kernel (ESLint đã chặn).
- **Tailwind + shadcn CHỈ cho admin + site routes** — cấm xuất hiện trong `packages/templates` (thiệp render inline theo theme config).
- Animation: Motion dynamic import; CSS-first khi đủ; mỗi mẫu mới xong phải đo Lighthouse mobile ≥ 90.
- Thời gian: dùng `parseLocalDateTime`/`toDateTimeInputValue` (giờ VN +07:00) — không tự new Date chuỗi local.
- Mọi bảng mới có `agency_id`; migration đi đường `drizzle-kit generate` → `db:migrate` (không dùng `db:push`).
- Skills invoke tại đúng task: `tailwind-design-system` (Task 1), `postgresql-table-design` (Task 3), `visual-design-foundations` + `interaction-design` (Task 6), `visual-edit-precision` (Task 8 nếu sửa UI theo ảnh).

## Review Focus

1. **Upload vượt quota** → HTTP 413 + thông báo tiếng Việt, không ghi file rác, `used_bytes` không tăng — pin: Task 4 test quota + Task 5 route map.
2. **Magic link hết hạn/sai token** → trang sửa không mở (404), không lộ bất kỳ UI admin nào — pin: Task 9 test token.
3. **Couple edit chỉ sửa được nội dung** (intro/story/gallery/hero text) — không sửa được events, không đổi publish status — pin: Task 9 use-case test whitelist trường.
4. **Template chưa bật trong `enabledTemplates`** → không render cho khách (portal tôn trọng gói) — pin: Task 7 e2e.
5. **Og-image sau publish** tồn tại và metadata og:url trỏ đúng — pin: Task 6 test + e2e.
6. **Media serve route** không cho đọc file ngoài thư mục media (path traversal) — pin: Task 5 test `../` bị chặn.

---

### Task 1: Tailwind v4 + shadcn setup (mặt mới)

**Files:** Modify `apps/web/package.json` (+`tailwindcss@^4`, `@tailwindcss/postcss`), Create `apps/web/postcss.config.mjs`, Create `apps/web/src/app/admin-v2.tailwind.css` (`@import "tailwindcss"; @theme { ...map tokens từ packages/ui } `), Create `apps/web/src/lib/utils.ts` (`cn` clsx+tailwind-merge), `apps/web/components.json` (shadcn), Create `apps/web/src/components/ui/*` (shadcn button/input/card/label/dialog — subset), Create `apps/web/src/app/_tailwind-check/page.tsx`.
**Interfaces (Produces):** Tailwind chỉ áp cho route subtree mới — dùng postcss global + lớp wrapper `.tw-scope` (Tailwind v4 không cần content config; kiểm soát bằng việc import CSS riêng trong layouts mới). Shadcn components export chuẩn `cn()`.

- [ ] Step 1: Cài deps + tạo configs (config task — không TDD).
- [ ] Step 2: Trang `_tailwind-check` dùng 1 class Tailwind + 1 Button shadcn → `pnpm dev` mở thấy style đúng, KHÔNG đụng giao diện M1 cũ.
- [ ] Step 3: `pnpm typecheck` xanh. Owner commit "chore: tailwind v4 + shadcn scoped".

### Task 2: Drizzle migration M2 — contact_leads + invitations.showcase

**Files:** Modify `apps/web/src/db/schema.ts` (+`contactLeads` bảng: id, agency_id, name, phone, message, created_at; `invitations` +cột `showcase` boolean default false), Generate `src/db/migrations/0002_m2_init.sql`.
**Interfaces (Produces):** `contactLeads`, `invitations.showcase` cho Tasks 3/7/11.

- [ ] Step 1: Sửa schema → `drizzle-kit generate --name m2_init`.
- [ ] Step 2: `db:migrate` cả `wedding` + `wedding_test`; `db:verify` (vẫn 10 bảng + cột mới). Owner commit.

### Task 3: Core — Quota + MediaAsset + AddInvitationMedia use case

**Files:** Create `packages/core/src/media/entities.ts` (`MediaAsset`: id, agencyId, invitationId, kind image|audio, key, mime, bytes, w?, h?, variants jsonb), `packages/core/src/media/ports.ts` (`MediaStore`: put(buffer, meta) → key; listByInvitation; totalBytes(); delete), `packages/core/src/media/use-cases.ts` + tests, Modify `packages/core/src/index.ts`.
**Interfaces (Produces):**
```ts
export class QuotaExceededError extends Error {}          // kèm usedBytes, quotaBytes
export interface MediaStore {
  put(input: { agencyId: string; invitationId: string; kind: "image"; buffer: Buffer; mime: string }): Promise<StoredMedia>  // sharp variants: gốc + webp 1600w + thumb 400w
  listByInvitation(invitationId: string): Promise<MediaAsset[]>
  totalBytes(): Promise<number>
}
export class AddInvitationMedia {
  constructor(deps: { store: MediaStore; invitations: InvitationRepository; license: LicenseVerifier; clock: Clock; makeId: IdFactory; quotaBytes: number })
  execute(input: { invitationId: string; agencyId: AgencyId; buffer: Buffer; mime: string }): Promise<MediaAsset>
  // 1) assertAdminWrite  2) invitation tồn tại  3) usedBytes + buffer.length > quotaBytes → QuotaExceededError  4) store.put  5) trả asset
}
```
- [ ] Step 1: RED — quota vượt (giả store totalBytes lớn) → `QuotaExceededError`; mime không ảnh → ValidationError; admin lapsed → PolicyBlockedError; hợp lệ → asset có variants.
- [ ] Step 2–4: FAIL → implement → PASS. Owner commit.

### Task 4: SharpMediaStorage adapter + upload route + serve route

**Files:** Create `apps/web/src/adapters/sharp-media-storage.ts` (disk `.media/<agency>/<invitation>/<key>` + sharp resize/webp), `apps/web/src/app/api/admin/invitations/[id]/media/route.ts` (multipart FormData → use case; map lỗi 403/404/413/400), `apps/web/src/app/media/[...key]/route.ts` (serve file, **chặn `..` path traversal**, Cache-Control immutable).
**Interfaces:** route dùng `getContainer().mediaStore` + `AddInvitationMedia` với `quotaBytes` từ env `MEDIA_QUOTA_GB` (mặc định 15) × 1024³.
- [ ] Step 1: RED contract test (tests/contract/media.spec.ts): upload buffer PNG thật → files tồn tại trên disk + asset rows; đường dẫn `..%2F..%2F.env.local` qua serve route → 400; quota env nhỏ (0.000001 GB) → 413.
- [ ] Step 2–4: FAIL → implement → PASS. Owner commit.

### Task 5: Og-image composite

**Files:** Create `apps/web/src/adapters/og-image.ts` (sharp: cover 1200×630 + tên cặp + ngày cưới, viết `.media/og/<slug>.png`), Modify `apps/web/src/app/api/admin/invitations/[id]/publish` flow — thực ra publish là server action: gọi generator sau `PublishInvitation` thành công; Create `apps/web/src/app/og/[slug]/route.ts` (serve png, 404 nếu chưa có).
**Interfaces:** `generateOgImage({ invitation }): Promise<string key>` — gọi trong `publishInvitationAction` sau khi use case OK (lỗi sharp không chặn publish — log + fallback coverImage).

- [ ] Step 1: RED contract test: publish invitation có cover → `/og/minh-huong` 200 + `content-type: image/png` + buffer > 5KB.
- [ ] Step 2–4: FAIL → implement → PASS. Owner commit.

### Task 6: Templates 3 → 12 + Motion cinematic

**Files:** Modify `packages/core/src/shared-kernel/template-registry.ts` (+9 TemplateDef: rực rỡ, vintage, tối giản, hoa, biển, núi, đương đại, hoàng gia, thanh lịch VN), Modify `packages/templates/src/templates.tsx` (+9 component tái dùng section primitives + animation wrappers), Create `packages/templates/src/motion.tsx` (`"use client"` FadeIn/SlideUp/PetalFall/Countdown — `motion/react` dynamic import), Modify `packages/core/src/shared-kernel/template-config.schema.ts` (+section `countdown` — target lấy từ events[0]).
**Interfaces:** `TEMPLATE_REGISTRY` (core) 12 mục; `getTemplate` (templates pkg) map đủ 12; `CountdownSection` nhận `target: Date`.
- Skills: **invoke `visual-design-foundations` + `interaction-design` trước khi viết 9 mẫu** (typography/palette/spacing + thiết kế tương tác mở phong bì/petal-fall/scroll reveal).
- [ ] Step 1: RED — registry test đếm 12 + schema nhận section countdown + reject countdown thiếu target (target suy từ events nên chỉ cần heading).
- [ ] Step 2–4: FAIL → implement 9 mẫu (mỗi mẫu: variant bố cục/màu/font theo visual-design-foundations; Motion chỉ ở hero + gallery + petal) → PASS.
- [ ] Step 5: Lighthouse mobile ≥ 90 cho 2 mẫu nặng nhất (chạy `pnpm --filter web exec next build && next start` + lighthouse CLI, ghi kết quả vào ledger). Owner commit.

### Task 7: Music library + render `<audio>`

**Files:** Create `packages/core/src/shared-kernel/music-registry.ts` (3–5 track: key, title, durationSec), Create `apps/web/public/music/` (3 file mp3 CC0 — tải bằng curl từ nguồn free ổn định; nếu tải không được: dừng, báo owner cung cấp file), Modify `packages/templates/src/sections.tsx` (+MusicPlayer client: `<audio controls preload="none" src="/music/<key>">` hiện khi `config.musicKey` khớp registry), Modify editor (select nhạc từ registry thay vì input tay).
- [ ] Step 1: RED — music-registry test: key duy nhất, file tồn tại trên disk (fs check trong apps/web/public/music).
- [ ] Step 2–4: FAIL → implement → PASS. Owner commit.

### Task 8: Editor upload UI (thay gallery URL)

**Files:** Modify `apps/web/src/app/admin/(dashboard)/invitations/[id]/page.tsx` (khối Upload: input file multiple + danh sách ảnh đã upload + nút xóa), Create `apps/web/src/components/admin/media-uploader.tsx` (shadcn + fetch POST multipart, hiện tiến trình, lỗi 413 tiếng Việt), Modify gallery section lưu `images` từ asset variant URL.
- [ ] Step 1: Manual checklist + e2e mở rộng (upload 1 ảnh PNG thật trong test bằng setInputFiles) → thấy ảnh hiện trong gallery preview. Owner commit.

### Task 9: Magic link cặp đôi (F4)

**Files:** Create `packages/core/src/invitation/couple-link.ts` (use cases: `CreateCoupleEditLink` (admin, TTL 30 ngày, signToken), `UpdateInvitationContent` (verify token → whitelist fields: hero.title/subtitle, couple-info.intro, story, gallery images text-only; KHÔNG đụng events/status/couple names) + tests), Create `apps/web/src/app/sua/[token]/page.tsx` + `actions.ts` (form nội dung, không nav admin), Modify editor (nút "Tạo link sửa cho cặp đôi" hiện link copy).
**Interfaces:**
```ts
export class CreateCoupleEditLink { constructor(deps: { repo; license; clock; guestSecret: string })
  execute({ invitationId, agencyId }): Promise<{ url: string }> }   // signToken(payload {invitationId}, ttl 30d)
export class UpdateInvitationContent { constructor(deps: { repo; clock; guestSecret: string })
  execute({ token, updates: { heroTitle?, heroSubtitle?, intro?, storyText?, galleryImages? } }): Promise<void>
  // verifyToken fail → CoupleLinkInvalidError; KHÔNG cho sửa events/status/couple
}
```
- [ ] Step 1: RED — token sai/hết hạn → `CoupleLinkInvalidError`; update hợp lệ chỉ đổi đúng các trường whitelist (events/publish giữ nguyên); admin tạo link → verify roundtrip.
- [ ] Step 2–4: FAIL → implement → PASS. Owner commit.

### Task 10: Site đại lý — repository + use cases + leads

**Files:** Create `packages/core/src/site/ports.ts` (`SitePageRepository`: get(pageKey)/save; `ContactLeadsRepository`: append/list), Create `packages/core/src/site/use-cases.ts` + tests (`SaveSitePage` (assertAdminWrite, content validate Zod per page), `SubmitContactLead` (rate limit + lưu), `ListContactLeads` (admin)), Modify `apps/web/src/db/schema.ts` nếu thiếu, Modify composition (sitePages, contactLeads adapters Drizzle).
**Interfaces:** page content schema mỗi trang: `{ heroTitle, heroSubtitle, sections: [...] }` — Zod trong shared-kernel (`site-page.schema.ts`).
- [ ] Step 1: RED — SaveSitePage lapsed → PolicyBlocked; SubmitContactLead hợp lệ → repo có row; lead thiếu phone → ValidationError.
- [ ] Step 2–4: FAIL → implement (Drizzle adapters + contract test 1 case roundtrip) → PASS. Owner commit.

### Task 11: Site đại lý — 5 trang public (Tailwind + shadcn)

**Files:** Create `apps/web/src/app/(site)/layout.tsx` (header nav 5 mục + footer, Tailwind), `apps/web/src/app/(site)/page.tsx` (Trang chủ — đè placeholder cũ: xóa `src/app/page.tsx`), `(site)/mau-thiep/page.tsx` (gallery từ `enabledTemplates` + `TEMPLATE_REGISTRY` data, **chỉ hiện mẫu đã bật** — Review Focus 4), `(site)/cap-doi/page.tsx` (showcase: invitations `showcase=true` + published), `(site)/bang-gia/page.tsx`, `(site)/lien-he/page.tsx` + form → `SubmitContactLead`, Modify `apps/web/src/app/admin/(dashboard)/site/[page]/page.tsx` (editor nội dung từng trang, form theo Zod schema).
- [ ] Step 1: RED e2e — `/mau-thiep` hiện đúng số mẫu đã bật; `/lien-he` submit lead → admin thấy; trang chưa có nội dung → fallback copy mặc định (không trắng trang).
- [ ] Step 2–4: FAIL → implement → PASS. Owner commit.

### Task 12: invitations.showcase toggle + trang cặp đôi dữ liệu

**Files:** Modify editor (+toggle "Hiện ở trang Cặp đôi"), Modify `(site)/cap-doi` (lọc showcase), Create migration? — đã có ở Task 2.
- [ ] Step 1: RED e2e — showcase off → không hiện; on → hiện.
- [ ] Step 2–4: FAIL → implement → PASS. Owner commit.

### Task 13: E2E M2a + cổng nghiệm thu

**Files:** Create `e2e/m2a.spec.ts` (upload ảnh → gallery hiện; magic link hết hạn → 404; lead submit → admin thấy; template countdown render; guest flow regression 1 case), Modify `playwright.config.ts` nếu cần.
- [ ] Step 1: Viết tests → `pnpm e2e` toàn bộ (m1 + m2a) PASS.
- [ ] Step 2: **Cổng M2a:** `pnpm typecheck` 0 · `pnpm lint` 0 · `pnpm test` xanh · contract xanh · `pnpm e2e` xanh · Lighthouse ≥ 90 (2 mẫu). Ledger kết quả. Owner commit "feat: M2a complete".

## Self-review notes

- Spec coverage: mục 16 (1–7) → Tasks 1(Tailwind), 3–5(media+quota+og), 6(12 mẫu+Motion), 7(nhạc), 9(magic link), 10–12(5 trang + showcase). Non-goal giữ nguyên: kéo-thả, Supabase, Vercel, Stripe.
- Type consistency: `MediaStore`/`AddInvitationMedia`/`SitePageRepository` dùng thống nhất xuyên suốt; quota qua env per-instance khớp mô hình DB-per-tenant.
- Review Focus 6 dòng — mỗi dòng có test pin (Tasks 4, 9, 9, 7/11, 5, 4).
- Proportion: plan ngắn hơn M1 (tái dùng ports/patterns đã có).
