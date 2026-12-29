# M1 Implementation Plan — Core + Render + RSVP

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** M1 của design doc — `packages/core` hexagonal đầy đủ + web skeleton: admin auth, tạo/publish thiệp, render 3 mẫu đầu, RSVP flow; mọi use case test xanh với in-memory adapter.

**Architecture:** Monorepo pnpm; `packages/core` thuần (entities/VOs/ports/use-cases, cấm import framework); `apps/web` Next.js App Router là adapter layer (route handler = parse Zod → use case → response); Drizzle + Postgres DB-per-tenant (M1 dùng 1 DB dev); template = JSON config (Zod ở shared-kernel) + React renderer.

**Tech Stack:** Node 22 LTS · TypeScript strict · pnpm 9 · Next.js 15.x + React 19 · Drizzle ORM + `postgres` (postgres-js) · Vitest · Playwright · @node-rs/argon2 · node:crypto (HMAC tokens) · CSS Modules (không UI lib)

**Spec:** `docs/superpowers/specs/2026-12-29-middle-path-design.md` (đã duyệt 2026-12-29)

## Global Constraints

- **CẤM `git commit`/`git push` bởi executor** (hard rule của owner). Cuối mỗi task: chạy `git status`, liệt kê file thay đổi = điểm commit cho owner.
- Mọi lệnh chạy trong **PowerShell tại repo root `D:\Project\wedding-invite-platform`** (bug Vitest drive-letter: dùng `D:\` hoa, không dùng Git Bash). Không dùng `&&`.
- `packages/core` cấm import `next`, `drizzle-orm`, `sharp`; `zod` chỉ được dùng trong `core/src/shared-kernel` — enforced bằng ESLint `no-restricted-imports`, CI fail khi vi phạm.
- Mọi bảng DB có cột `agency_id`; instance đọc `AGENCY_ID` từ env, dev mặc định `"local"`.
- Thời gian lưu UTC (`timestamptz`). UI copy tiếng Việt.
- `agencyId` là tham số bắt buộc của mọi port method (chuẩn bị merge multi-tenant).
- Không dùng UI lib / Tailwind — CSS Modules + design tokens trong `packages/ui`.
- Alias path: `@core/*` → `packages/core/src/*`; `@templates/*` → `packages/templates/src/*`; `@web/*` → `apps/web/src/*`.

## Review Focus

1. **Cùng một guest gửi RSVP 2 lần (double-tap)** → phải latest-wins, summary đếm 1 lần — pin: Task 8 test "latest wins updates existing response and counts once".
2. **Guest link `?g=` token giả mạo/hết hạn** → trang vẫn render, xử lý như khách vãng lai, không crash — pin: Task 3 test "tampered token fails verify" + Task 13 bước verify-fallback.
3. **Slug từ tên tiếng Việt** → "Minh Hương" → `minh-huong` (bỏ dấu), chuỗi rỗng/ký tự lỗi → reject — pin: Task 2 test Slug.
4. **RSVP spam burst cùng ip** → `RateLimitError` → HTTP 429, không bao giờ 500 — pin: Task 8 test rate limit + Task 13 route map lỗi.
5. **License lapsed + còn thiệp có ngày cưới tương lai** → khách mời vẫn xem + gửi RSVP, admin write bị chặn — pin: Task 6 test matrix.

---

### Task 1: Scaffold monorepo + dev infra + boundary lint

**Files:**
- Create: `package.json` (root), `pnpm-workspace.yaml`, `tsconfig.base.json`, `.gitignore`, `.env.example`, `vitest.config.ts`
- Create: `packages/core/{package.json,tsconfig.json,eslint.config.mjs}` + `packages/core/src/index.ts` (empty barrel)
- Create: `packages/templates/{package.json,tsconfig.json}`, `packages/ui/{package.json,tsconfig.json}`
- Create: `apps/web/` — Next.js 15 tối giản: `package.json`, `next.config.ts` (`output: "standalone"`), `tsconfig.json`, `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/globals.css`, `eslint.config.mjs`
- Create: `infra/docker-compose.dev.yml` (postgres:16, port 5432, volume)
- Create: `apps/web/.env.local.example` (`DATABASE_URL`, `AGENCY_ID=local`, `LICENSE_STATUS=active`, `TOKEN_SECRET`, `SESSION_SECRET`)

**Interfaces (Produces):**
- Scripts root: `pnpm typecheck` (tsc -b tất cả package), `pnpm lint`, `pnpm test` (vitest run), `pnpm e2e` (Playwright, Task 14), `pnpm dev` (next dev trong apps/web)
- `packages/core` export barrel `@core` rỗng sẵn sàng

- [ ] **Step 1: Viết toàn bộ config files theo Files ở trên.** `vitest.config.ts` root dùng `projects` trỏ `packages/*/vitest.unit.config.ts` (mỗi package một project, include `src/**/*.test.ts`). `apps/web/package.json` scripts: `dev`, `build`, `typecheck`, `db:push`.
- [ ] **Step 2: ESLint boundary rule trong `packages/core/eslint.config.mjs`** — `no-restricted-imports` error cho patterns `next*`, `drizzle-orm*`, `sharp`; rule thứ hai áp cho mọi file TRỪ `src/shared-kernel/**` cấm `zod`.
- [ ] **Step 3: Chứng minh rule bắt được vi phạm** — tạo tạm `packages/core/src/__lint_fixture__.ts` chứa `import "next"`.
- [ ] **Step 4: Chạy `pnpm lint` — Expected: FAIL báo no-restricted-imports.** Xóa fixture, chạy lại — Expected: PASS.
- [ ] **Step 5: `pnpm install`; `docker compose -f infra/docker-compose.dev.yml up -d`; `pnpm typecheck`; `pnpm test` (0 test, exit 0); `pnpm dev` mở `http://localhost:3000` thấy trang chào.** Liệt kê `git status` — owner commit "chore: m1 scaffold".

### Task 2: Value objects (core/invitation)

**Files:**
- Create: `packages/core/src/invitation/value-objects.ts`, `packages/core/src/invitation/value-objects.test.ts`

**Interfaces (Produces):**
```ts
export class Slug {
  static from(raw: string): Slug                       // throw InvalidSlugError nếu sau slugify rỗng
  static slugify(raw: string): string                  // NFD bỏ dấu, lowercase, [a-z0-9-]+, gộp "-"
  toString(): string
}
export class WeddingDate {
  static from(iso: string): WeddingDate                // throw InvalidDateError nếu không parse/roundtrip
  toDate(): Date; valueOf(): string                    // "YYYY-MM-DD"
}
export class EventInfo {
  static from(label: string, iso: string, location: string): EventInfo  // throw InvalidEventError nếu label/location trim rỗng hoặc datetime không parse
  isComplete(): boolean
  fields: { label: string; datetime: Date; location: string }
}
export class BrandTokens {
  static from(primary: string, secondary: string): BrandTokens          // throw InvalidBrandError nếu không khớp /^#[0-9a-fA-F]{6}$/
}
```

- [ ] **Step 1: Write failing tests** — assertions bắt buộc: `Slug.slugify("Minh Hương") === "minh-huong"`; `Slug.slugify("Đám cưới 2026!") === "dam-cuoi-2026"`; `Slug.from("!!!")` throw `InvalidSlugError`; `WeddingDate.from("2026-02-30")` throw; `WeddingDate.from("2026-05-18").valueOf() === "2026-05-18"`; `EventInfo.from("", ...)`, `EventInfo.from("Lễ Vu Quy", "abc", "Nhà trai")` throw; `EventInfo.from("Lễ Tân Hôn", "2026-05-18T08:00:00Z", "Nhà gái").isComplete()` true; `BrandTokens.from("#zzzzz", "#111111")` throw.
- [ ] **Step 2: `pnpm vitest run packages/core/src/invitation/value-objects.test.ts` — Expected: FAIL (module chưa tồn tại).**
- [ ] **Step 3: Implement đúng signatures trên** (slugify dùng `normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g,"d").replace(/Đ/g,"D")`).
- [ ] **Step 4: Chạy lại — Expected: PASS.** Owner commit.

### Task 3: shared-kernel — template-config Zod schema + signed tokens

**Files:**
- Create: `packages/core/src/shared-kernel/template-config.schema.ts` + `.test.ts`
- Create: `packages/core/src/shared-kernel/tokens.ts` + `.test.ts`

**Interfaces (Produces):**
```ts
// template-config.schema.ts
export const SectionSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("hero"), title: z.string(), subtitle: z.string(), coverImage: z.string().url() }),
  z.object({ kind: z.literal("couple-info"), brideName: z.string(), groomName: z.string(), intro: z.string() }),
  z.object({ kind: z.literal("events"), heading: z.string() }),                    // events render từ invitation.events, không lặp trong config
  z.object({ kind: z.literal("story"), heading: z.string(), paragraphs: z.array(z.string().min(1)).min(1) }),
  z.object({ kind: z.literal("gallery"), images: z.array(z.string().url()).min(1) }),
  z.object({ kind: z.literal("wishes"), heading: z.string() }),
  z.object({ kind: z.literal("rsvp"), heading: z.string() }),
])
export const InvitationConfigSchema = z.object({ theme: z.object({ primary: z.string(), secondary: z.string(), fontTitle: z.string(), fontBody: z.string() }), musicKey: z.string().nullable(), sections: z.array(SectionSchema).min(1) })
export type InvitationConfig = z.infer<typeof InvitationConfigSchema>
export function parseInvitationConfig(raw: unknown): InvitationConfig    // throw ZodError
// tokens.ts
export interface GuestLinkPayload { invitationId: string; guestId: string; name: string }
export function signToken<T>(secret: string, payload: T, ttlMs?: number): string   // base64url(headerless HMAC-SHA256: payload.exp.sig)
export function verifyToken<T>(secret: string, token: string): T | null            // null nếu sai sig / hết hạn
export function signGuestLink(secret: string, p: GuestLinkPayload): string
export function verifyGuestLink(secret: string, token: string): GuestLinkPayload | null
```

- [ ] **Step 1: Failing tests:** `parseInvitationConfig` chấp nhận config hero+events hợp lệ; reject `sections:[{kind:"magic"}]`; reject gallery rỗng. Token: roundtrip `verifyToken(signToken(s, p))` sâu bằng `p`; đổi 1 ký tự sig → null; `ttlMs: -1` → null (hết hạn); guest link roundtrip + tamper → null.
- [ ] **Step 2: Run — Expected FAIL. Step 3: Implement (node:crypto createHmac, base64url). Step 4: Run — PASS.** Owner commit.

### Task 4: Entities — Invitation aggregate, Couple, Guest, AgencyProfile, GuestResponse

**Files:**
- Create: `packages/core/src/invitation/entities.ts` + `.test.ts`
- Create: `packages/core/src/agency/entities.ts` + `.test.ts`
- Create: `packages/core/src/guest-response/entities.ts` + `.test.ts`

**Interfaces (Produces):**
```ts
export type InvitationStatus = "draft" | "published"
export class Couple { constructor(fields: { id: string; agencyId: AgencyId; brideName: string; groomName: string; weddingDate: WeddingDate; contact?: string }) }
export class Guest { id: string; invitationId: string; displayName: string; sortOrder: number; linkTokenHash: string | null; firstOpenedAt: Date | null }
export class Invitation {
  id: string; agencyId: AgencyId; couple: Couple; slug: Slug; templateId: string
  config: InvitationConfig; events: EventInfo[]; guests: Guest[]; status: InvitationStatus; publishedAt: Date | null
  static create(input: { id: string; agencyId: AgencyId; couple: Couple; slug: Slug; templateId: string; config: InvitationConfig }): Invitation
  replaceEvents(events: EventInfo[]): void
  addGuests(names: string[], makeId: () => string): Guest[]     // dedupe theo displayName (trim, không phân biệt hoa thường)
  markGuestOpened(guestId: string, at: Date): void              // chỉ set lần đầu
  publish(clock: Clock): void                                   // throw IncompleteInvitationError nếu brideName/groomName rỗng hoặc 0 event isComplete; set status + publishedAt
}
export class AgencyProfile { /* name, logoKey, brand: BrandTokens, enabledTemplates: string[], domain */ static from(...): AgencyProfile; enableTemplate(id: string, knownIds: string[]): void /* throw UnknownTemplateError */ }
export type ResponseType = "rsvp" | "wish"
export type ResponseSource = { kind: "guest"; guestId: string } | { kind: "anonymous" }
export class GuestResponse {
  id; agencyId; invitationId; type: ResponseType; source: ResponseSource; attending: boolean | null
  partySize: number; senderName: string; message: string; approved: boolean; ipHash: string; createdAt: Date
  static rsvp(input: { ..., partySize: number, source: ResponseSource, ... }): GuestResponse   // partySize clamp 0..10
  static wish(input): GuestResponse                                                             // approved = false
  approve(): void
}
```

- [ ] **Step 1: Failing tests:** `publish` thiếu event → `IncompleteInvitationError`; publish đủ → status `"published"` + `publishedAt` từ clock; `addGuests([" Minh ","minh"])` → 1 guest "Minh"; `markGuestOpened` idempotent; `GuestResponse.rsvp` partySize -3 → 0, 99 → 10; `wish` approved false; `AgencyProfile.enableTemplate("t9", ["t1","t2"])` throw `UnknownTemplateError`.
- [ ] **Step 2–4: Run FAIL → implement → PASS.** Owner commit.

### Task 5: Ports + in-memory test doubles

**Files:**
- Create: `packages/core/src/invitation/ports.ts`, `packages/core/src/guest-response/ports.ts`, `packages/core/src/agency/ports.ts`, `packages/core/src/licensing/ports.ts`, `packages/core/src/shared/ports.ts` (Clock, IdFactory, Hasher)
- Create: `packages/core/src/testing/in-memory.ts` (InMemoryInvitationRepository, InMemoryGuestResponseRepository, InMemorySummaryStore, InMemoryRateLimiter, FixedClock, StaticLicenseVerifier, InMemoryAdminUserRepository, InMemoryAgencyProfileRepository)
- Create: `packages/core/src/testing/in-memory.test.ts` (hành vi doubles, không phải use case)

**Interfaces (Produces) — các task sau tiêu thụ đúng tên này:**
```ts
export interface Clock { now(): Date }
export type IdFactory = () => string
export interface Hasher { hash(plain: string): Promise<string>; verify(plain: string, hash: string): Promise<boolean> }
export interface InvitationRepository {
  bySlug(slug: string, agencyId: AgencyId): Promise<Invitation | null>
  byId(id: string): Promise<Invitation | null>
  save(inv: Invitation): Promise<void>
  listForAdmin(agencyId: AgencyId): Promise<Array<{ id: string; slug: string; coupleNames: string; status: InvitationStatus; weddingDate: string }>>
  slugExists(slug: string, agencyId: AgencyId): Promise<boolean>
}
export interface GuestResponseRepository {
  appendOrReplaceGuestResponse(resp: GuestResponse & { source: { kind: "guest"; guestId: string } }): Promise<void>  // latest-wins theo (invitationId, guestId)
  append(resp: GuestResponse): Promise<void>
  listByInvitation(invitationId: string): Promise<GuestResponse[]>
}
export interface SummaryStore {
  recount(invitationId: string): Promise<void>    // đếm lại từ responses: rsvpYes (attending=true, unique guest), rsvpNo, wishes (approved), views ngoài store này
  get(invitationId: string): Promise<{ rsvpYes: number; rsvpNo: number; wishes: number }>
}
export interface RateLimiter { allow(key: string, limit: number, windowMs: number): Promise<boolean> }
export interface LicenseVerifier { status(): Promise<"active" | "grace" | "lapsed"> }
export interface AdminUserRepository { findByEmail(email: string): Promise<{ id: string; email: string; passwordHash: string } | null>; save(u: { id: string; email: string; passwordHash: string }): Promise<void> }
export interface AgencyProfileRepository { get(): Promise<AgencyProfile>; save(p: AgencyProfile): Promise<void> }
```
In-memory hành vi: `InMemoryRateLimiter` sliding window thật theo clock inject; `InMemorySummaryStore.recount` quét responses của repo truyền vào (constructor).

- [ ] **Step 1: Failing tests:** limiter cho 2/3 rồi chặn ở window; summary recount đúng 1 yes/1 no/1 wish-approved; repo roundtrip save→bySlug.
- [ ] **Step 2–4: FAIL → implement → PASS.** Owner commit.

### Task 6: AccessPolicy (licensing/policy)

**Files:**
- Create: `packages/core/src/licensing/policy.ts` + `policy.test.ts`

**Interfaces (Produces):**
```ts
export type LicenseStatus = "active" | "grace" | "lapsed"
export interface AccessDecision { publicView: boolean; publicRespond: boolean; adminWrite: boolean; marketingBanner: boolean }
export class AccessPolicy {
  static decide(status: LicenseStatus, now: Date, lastLiveWedding: Date | null): AccessDecision
  // active|grace → { true, true, true, false }
  // lapsed → publicView true; publicRespond = lastLiveWedding !== null && now <= lastLiveWedding + 7 ngày; adminWrite false; banner true
}
```
- [ ] **Step 1: Failing test matrix (≥6 case):** active; grace; lapsed + wedding còn 30 ngày → respond **true**; lapsed + lễ cách 8 ngày → false; lapsed + null wedding → false; lapsed → adminWrite false + banner true.
- [ ] **Step 2–4: FAIL → implement → PASS.** Owner commit.

### Task 7: Use cases — invitation

**Files:**
- Create: `packages/core/src/invitation/use-cases.ts` + `use-cases.test.ts` + `errors.ts`

**Interfaces:**
- Consumes: ports Task 5, entities Task 4, `parseInvitationConfig` Task 3.
- Produces:
```ts
export class SlugTakenError extends Error {}
export class NotFoundError extends Error {}
export class PolicyBlockedError extends Error {}
export class CreateInvitation {
  constructor(deps: { repo: InvitationRepository; makeId: IdFactory })
  execute(input: { agencyId: AgencyId; brideName: string; groomName: string; weddingDateIso: string; templateId: string; slugRaw: string }): Promise<{ invitationId: string }>
  // Slug.from(slugRaw); repo.slugExists → SlugTakenError; save draft với config mặc định (hero+events sections, theme từ template registry truyền vào qua input.defaultConfig)
}
export class PublishInvitation {
  constructor(deps: { repo: InvitationRepository; clock: Clock })
  execute(input: { invitationId: string }): Promise<void>   // load → publish(clock) → save; NotFoundError nếu không thấy
}
class GetPublicInvitation {
  constructor(deps: { repo: InvitationRepository; license: LicenseVerifier; clock: Clock })
  execute(input: { slug: string; agencyId: AgencyId }): Promise<{ invitation: Invitation; decision: AccessDecision } | null>
  // null nếu không thấy/chưa published; decision = AccessPolicy.decide(status, now, lastLiveWedding(invitation)) — lastLiveWedding = max events datetime của invitation
}
```
Chú ý: `CreateInvitation.execute` nhận thêm `defaultConfig: InvitationConfig` (từ registry) — config người dùng sửa sau ở editor.

- [ ] **Step 1: Failing tests:** tạo OK → `repo.bySlug` thấy draft; slug trùng → `SlugTakenError`; publish không tồn tại → `NotFoundError`; `GetPublicInvitation` với draft → null; published + license lapsed + event tương lai → decision.publicRespond true.
- [ ] **Step 2–4: FAIL → implement → PASS.** Owner commit.

### Task 8: Use cases — guest-response (RSVP/Wish/View)

**Files:**
- Create: `packages/core/src/guest-response/use-cases.ts` + `use-cases.test.ts`

**Interfaces:**
- Consumes: ports Task 5, entities Task 4, token utils Task 3 (`verifyGuestLink`).
- Produces:
```ts
export class RateLimitError extends Error {}
export class SubmitRsvp {
  constructor(deps: { responses: GuestResponseRepository; invitations: InvitationRepository; limiter: RateLimiter; summary: SummaryStore; clock: Clock; makeId: IdFactory; guestSecret: string })
  execute(input: { slug: string; agencyId: AgencyId; guestToken: string | null; senderName: string; attending: boolean; partySize: number; message?: string; ipHash: string }): Promise<void>
  // 1) limiter.allow(`rsvp:${ipHash}`, 5, 60_000) → false throw RateLimitError
  // 2) invitation published theo slug → NotFoundError; decode guestToken → source guest (token giả → anonymous)
  // 3) guest → appendOrReplaceGuestResponse; anonymous → append
  // 4) summary.recount
}
export class SubmitWish { /* như SubmitRsvp, limiter 10/60s, approved=false, recount */ }
export class RecordView {
  constructor(deps: { responses: GuestResponseRepository; invitations: InvitationRepository; summary: SummaryStore; clock: Clock; makeId: IdFactory; guestSecret: string; viewStore: ViewStore })
  execute(input: { slug: string; guestToken: string | null }): Promise<void>
  // ViewStore interface (ports): incrementDay(invitationId, dayIso): Promise<void>
}
```
- [ ] **Step 1: Failing tests (Review Focus 1, 4):** cùng guest gửi 2 lần (attending đổi) → repo chỉ còn 1 row, summary rsvpYes vẫn 1; anonymous 2 lần → 2 rows nhãn khách lạ; burst 6 request trong 1 phút → lần 6 throw `RateLimitError`; `RecordView` 2 lần cùng guest → `firstOpenedAt` không đổi, day count = 2.
- [ ] **Step 2–4: FAIL → implement → PASS.** Owner commit.

### Task 9: Drizzle schema + client + db:push

**Files:**
- Create: `apps/web/src/db/schema.ts` (10 bảng theo design doc mục 7, đủ cột + `agency_id` + index unique `(agency_id, slug)` trên invitations), `apps/web/src/db/client.ts` (postgres-js + drizzle, lazy singleton theo `DATABASE_URL`), `apps/web/drizzle.config.ts`
- Create: `apps/web/tests/contract/helpers.ts` (`describe.skipIf(!process.env.TEST_DATABASE_URL)` + truncate helper)

**Interfaces (Produces):** export `schema` tables: `agencyProfile, adminUsers, couples, invitations, guests, guestResponses, viewEvents, invitationSummary, sitePages, licenses` — tên snake_case trong DB, camelCase trong TS.

- [ ] **Step 1: Viết schema đúng design doc mục 7.**
- [ ] **Step 2: `docker compose -f infra/docker-compose.dev.yml up -d`; set `TEST_DATABASE_URL`; chạy `pnpm --filter web exec drizzle-kit push` — Expected: các bảng tạo thành công (kiểm bằng `select table_name` qua psql hoặc 1 script nhỏ).** Owner commit.

### Task 10: Drizzle repositories + contract tests

**Files:**
- Create: `apps/web/src/adapters/drizzle-invitation-repository.ts`, `drizzle-guest-response-repository.ts` (kèm summary recount trong 1 transaction), `drizzle-admin-user-repository.ts`, `drizzle-agency-profile-repository.ts`, `drizzle-view-store.ts`, `adapters/hashers.ts` (ArgonHasher `@node-rs/argon2`)
- Create: `apps/web/tests/contract/repositories.contract.spec.ts`

**Interfaces:**
- Consumes: port interfaces Task 5, entities Task 4, schema Task 9.
- Produces: các class implement đúng port interfaces; mapping row↔entity trong `_toEntity`/`_toRow` private.

- [ ] **Step 1: Failing contract tests (skipIf không có TEST_DATABASE_URL):** invitation roundtrip (save → bySlug trả entity đúng fields/status/events/guests); `slugExists` đúng; guest rsvp latest-wins trên PG (2 lần → 1 row, giá trị mới); summary recount khớp; admin user findByEmail; agency profile roundtrip.
- [ ] **Step 2: Run — Expected FAIL (chưa có adapters). Step 3: Implement mapping. Step 4: Run với TEST_DATABASE_URL — PASS.** Owner commit.

### Task 11: Admin auth — use case + session + routes + seed

**Files:**
- Create: `packages/core/src/agency/use-cases.ts` + `.test.ts` (LoginAdmin, CreateAdminUser)
- Create: `apps/web/src/auth/session.ts` (signed cookie qua `signToken/verifyToken` Task 3, `SESSION_SECRET`, ttl 7 ngày), `apps/web/src/auth/hashers` dùng Task 10 ArgonHasher
- Create: `apps/web/src/app/api/admin/login/route.ts`, `apps/web/src/app/api/admin/logout/route.ts`, `apps/web/src/middleware.ts` (chặn `/admin/*` không có session hợp lệ → redirect `/admin/login`)
- Create: `apps/web/scripts/create-admin.ts` (đọc env ADMIN_EMAIL/ADMIN_PASSWORD, tạo user qua use case)

**Interfaces (Produces):**
```ts
export class InvalidCredentialsError extends Error {}
export class LoginAdmin { constructor(deps: { users: AdminUserRepository; hasher: Hasher; clock: Clock })
  execute(input: { email: string; password: string }): Promise<{ token: string }> }  // token = signToken(SESSION_SECRET, { sub, exp })
export class CreateAdminUser { constructor(deps: { users: AdminUserRepository; hasher: Hasher; makeId: IdFactory })
  execute(input: { agencyId: AgencyId; email: string; password: string }): Promise<{ id: string }> } // throw WeakPasswordError < 8 ký tự
```
- [ ] **Step 1: Failing tests:** login sai password → `InvalidCredentialsError`; đúng → token verify roundtrip; CreateAdminUser hash không lưu plaintext; weak password throw.
- [ ] **Step 2–4: FAIL → implement → PASS.** Route handlers: parse Zod → use case → 200/Set-Cookie HttpOnly SameSite=Lax | 401. Middleware đọc cookie `admin_session`, verify, không hợp lệ → rewrite `/admin/login`.
- [ ] **Step 5: Chạy `pnpm --filter web exec tsx scripts/create-admin.ts` với env thử nghiệm — Expected: user tạo trong DB.** Owner commit.

### Task 12: Admin UI — login, dashboard, tạo thiệp, editor, trang RSVP

**Files:**
- Create: `apps/web/src/app/admin/login/page.tsx` + `actions.ts`, `apps/web/src/app/admin/layout.tsx` (nav + logout), `apps/web/src/app/admin/page.tsx` (dashboard list qua `listForAdmin`), `apps/web/src/app/admin/invitations/new/page.tsx` + `actions.ts` (form: bride/groom/ngày cưới/template/slug → CreateInvitation), `apps/web/src/app/admin/invitations/[id]/page.tsx` + `actions.ts` (editor: sửa events, nội dung sections theo config, thêm/xóa guests, nút Publish → PublishInvitation), `apps/web/src/app/admin/invitations/[id]/rsvp/page.tsx` (bảng responses + summary từ SummaryStore/repo)
- Create: `packages/ui/src/tokens.css` (màu/spacing cơ bản) + `apps/web` import

**Interfaces:**
- Consumes: use cases Task 7/8/11, adapters Task 10, composition `apps/web/src/composition.ts` (**tạo file này Task 12 — nơi duy nhất new concrete adapters + inject**).
- Produces: server actions `createInvitationAction`, `publishInvitationAction`, `updateInvitationAction`, `addGuestsAction` — mỗi action: parse Zod → use case → `revalidatePath`.

- [ ] **Step 1: Implement `composition.ts`** — export `getContainer()` singleton: đọc env, new Drizzle adapters + ArgonHasher + StaticLicenseVerifier (đọc `LICENSE_STATUS`) + InMemoryRateLimiter + FixedClock→SystemClock.
- [ ] **Step 2: Implement 5 page groups theo Files.** Editor là form HTML thuần + server actions (không client state phức tạp ở M1); guests nhập textarea nhiều dòng.
- [ ] **Step 3: `pnpm dev` kiểm tay theo checklist:** login sai → lỗi hiện tại trang; tạo thiệp → dashboard thấy; vào editor thêm events + guests → Publish → status đổi; trang RSVP hiện bảng rỗng. Owner commit.

### Task 13: Templates registry + 3 mẫu + trang public + API routes

**Files:**
- Create: `packages/templates/src/registry.ts` (mảng `{ id, name, component }`), `src/sections/*.tsx` (primitives: Hero, CoupleInfo, EventsList, Story, Gallery, WishWall, RsvpForm client), `src/templates/{classic,modern,korea}.tsx` (3 template compose sections khác thứ tự/màu), `src/index.ts` export `renderInvitation(config, invitation, ctx)` + `TEMPLATE_REGISTRY`
- Create: `apps/web/src/app/thiep/[slug]/page.tsx` (SSR: GetPublicInvitation + policy; verify `?g=` → tên khách + RecordView; banner lapsed; lapsed + quá lễ → trang "thiệp đã kết thúc"; `generateMetadata` og từ couple names + coverImage), `src/app/thiep/[slug]/opengraph-image.tsx` bỏ — og-image đầy đủ là M2, M1 metadata dùng coverImage URL
- Create: `apps/web/src/app/api/invitations/[slug]/rsvp/route.ts`, `.../wish/route.ts`, `.../view/route.ts` — mỗi route: Zod parse → use case → map lỗi: `RateLimitError`→429, `NotFoundError`→404, `PolicyBlockedError`→403, Zod→400
- Create: `apps/web/src/adapters/rate-limiter.ts` (InMemoryRateLimiter từ Task 5, instance singleton trong composition)
- Create: `packages/core/src/licensing/errors.ts` (`PolicyBlockedError` dùng chung — nếu Task 7 đã tạo thì reuse)

**Interfaces:**
- Consumes: registry nhận `InvitationConfig` + view-data `{ couple, events, guests?, wishWall: Array<{ senderName, message, createdAt }>, guestName: string | null, decision }`.
- Produces: `getTemplate(id: string): TemplateDef | null`; section props types export từ `@templates`.

- [ ] **Step 1: Failing test đơn giản cho registry:** `getTemplate("classic")` tồn tại; id lạ → null (vitest trong packages/templates).
- [ ] **Step 2: Implement registry + 3 template + sections.** RsvpForm là client component POST tới `/api/invitations/[slug]/rsvp`, hiện thông báo thành công/lỗi 429 bằng copy tiếng Việt.
- [ ] **Step 3: Route handlers 3 endpoints theo đúng mapping lỗi (Review Focus 4).**
- [ ] **Step 4: `pnpm dev` — mở `/thiep/minh-huong` (thiệp đã publish ở Task 12) thấy render template; submit RSVP thành công; wish mới KHÔNG hiện trong wall (chưa duyệt). Owner commit.**

### Task 14: Playwright smoke + cổng M1

**Files:**
- Create: `playwright.config.ts` (root; webServer: `pnpm dev`, baseURL localhost:3000; env test DB riêng), `e2e/m1.spec.ts`, `e2e/seed.ts` (global setup: nối TEST_DATABASE_URL, dùng composition + use cases tạo admin/invitation published/3 template/guest token)
- Modify: root `package.json` script `e2e`

**Interfaces:** seed dùng use cases (không insert SQL tay) — chứng minh composition chạy được ngoài Next runtime.

- [ ] **Step 1: Viết `e2e/m1.spec.ts`:** 3 test render (mỗi template 1 slug, assert text tên cặp + heading RSVP); 1 test submit RSVP qua UI form → assert thông báo thành công; 1 test admin: login → dashboard thấy thiệp → trang RSVP thấy response mới + summary `rsvpYes=1`; 1 test token giả `?g=xxx` → trang vẫn 200 + hiện như khách lạ.
- [ ] **Step 2: `pnpm e2e` — Expected: PASS toàn bộ.**
- [ ] **Step 3: Cổng M1: `pnpm typecheck`; `pnpm lint`; `pnpm test`; `pnpm e2e` — cả 4 xanh.** Owner commit "feat: M1 complete" — xong M1, lên kế hoạch M2.

---

## Self-review notes

- **Spec coverage:** M1 scope trong design doc mục 11 — core (VO/entities/ports/use-cases/AccessPolicy) Tasks 2–8; admin auth + tạo/publish Tasks 11–12; render 3 mẫu Task 13; RSVP flow Tasks 8+13+14; in-memory tests xanh là gate mọi task. Drizzle contract test (spec mục 9) Task 10. Playwright smoke (spec mục 9) Task 14. Không có yêu cầu M1 nào thiếu task.
- **Loại khỏi M1 có chủ đích (thuộc M2):** media upload/sharp, og-image pipeline, magic link cặp đôi, provisioner, license worker thật, 12 mẫu, deploy waves, backups.
- **Type consistency:** port/`use-case` signatures dùng thống nhất `appendOrReplaceGuestResponse`, `SummaryStore.recount`, `AccessPolicy.decide(status, now, lastLiveWedding)` xuyên suốt; đã rà tên giữa Tasks 5→14.
- **Review Focus:** 5/5 dòng có test pin ở task sở hữu (Tasks 8, 3+13, 2, 8+13, 6).
- **Proportion:** plan ~một phần ba lượng code M1 ước tính — signatures + assertions, không transcript thân hàm (trừ slugify/token format là quyết định chứ không phải thân hàm hiển nhiên).
