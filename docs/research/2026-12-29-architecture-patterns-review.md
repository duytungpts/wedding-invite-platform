# Chuẩn hóa kiến trúc — Clean/Hexagonal/DDD review (2026-12-29)

Áp dụng skill architecture-patterns để kiểm tra bản kiến trúc công nghệ dự kiến (đường giữa: bạn host, đại lý tự quản nội dung, per-agency instance) và chuẩn hóa trước khi viết design doc.

## 1. Bốn lỗ hổng bị bắt và cách sửa

| # | Rủi ro ở bản nháp | Hậu quả | Sửa |
|---|---|---|---|
| 1 | Logic nghiệp vụ chảy vào route handlers / server actions (query Drizzle trong RSC) | Không test use case nếu không có DB; khóa cứng vào Next.js | Use cases + composition root duy nhất |
| 2 | Zod dùng lẫn lộn trên entity | Entity bám framework, invariant validate muộn | Zod chỉ ở mép (DTO HTTP + shared-kernel schema); invariant trong constructor value objects |
| 3 | Policy read-only/grace license rải middleware lỏm | Chính sách tiền nằm rải rác | AccessPolicy duy nhất trong `licensing/` |
| 4 | `agency_id` chỉ là ý định | Migration multi-tenant phải sửa domain | `agencyId` là field entity + tham số port |

## 2. Bounded contexts (modular monolith)

| Context | Chứa | Loại |
|---|---|---|
| Invitation | Couple, Invitation, Guest, media ref | Core domain |
| GuestResponse | Rsvp, Wish, ViewEvent — append-only | Core, tách riêng |
| AgencyAdmin | AgencyProfile, AdminUser, session | Supporting |
| Licensing | LicenseVerifier + AccessPolicy | Supporting |
| PlatformOps | provisioner, ops dashboard — ngoài instance | Hệ riêng, ghép qua shared kernel |

Shared kernel (instance ↔ provisioner ↔ ops): template-config.schema (Zod), license token format, migration runner — chỉ contract types.

## 3. Cấu trúc + quy tắc dependency

```
packages/core/src/
├── invitation/        entities · value-objects · ports · use-cases
├── guest-response/    ports · use-cases
├── agency/            ports
├── licensing/         ports: LicenseVerifier · policy: AccessPolicy
└── shared-kernel/     template-config.schema.zod · license-token · agencyId
```

| Layer | Được import |
|---|---|
| core | chỉ core + shared-kernel |
| adapters (drizzle, sharp, worker-license) | core |
| apps/web (route, RSC, composition) | tất cả; route handler = parse (Zod) → use case → map response |

CI enforce bằng ESLint boundaries (core import next/drizzle/sharp → fail).

Composition root: `apps/web/src/composition.ts` — nơi duy nhất biết concrete class.

## 4. Aggregates

- **Invitation (root):** config + guests; invariant slug unique qua port, wedding date hợp lệ, publish đủ trường bắt buộc
- **AgencyProfile (root):** branding + mẫu được bật
- **RSVP/Wish/View:** KHÔNG thuộc aggregate Invitation (volume lớn, không invariant chéo ngoài token hợp lệ); `SubmitRsvp` resolve GuestToken → append + cập nhật projection `invitation_summary`. Không event bus ở MVP.

## 5. Ports then chốt

```ts
interface InvitationRepository {
  bySlug(slug: Slug, agencyId: AgencyId): Promise<Invitation | null>
  byId(id: InvitationId): Promise<Invitation | null>
  save(inv: Invitation): Promise<void>
  listForAdmin(agencyId: AgencyId): Promise<InvitationSummary[]>
}
interface MediaStorage { put(key, buf, meta): Promise<void>; url(key): string }
interface LicenseVerifier { status(): Promise<LicenseStatus> } // active | grace | read-only
interface Clock { now(): Date }
```

## 6. Biên test

- Use-case unit: Vitest + in-memory repo — không DB/Docker
- Value-object tests: invariant chết ở biên
- Contract test Drizzle repo: Postgres thật, CI 1 lần/PR
- Playwright smoke: render 3 mẫu + RSVP thật + og-tag snapshot
- Boundary lint trong CI

## 7. Migration multi-tenant (quyền chọn mua được)

> 30–50 đại lý: viết `MultiTenantInvitationRepository` (shared DB + `WHERE agency_id`) + đổi composition.ts. Domain/use cases/policy/tests không đổi.

## 8. Cố tình không làm

Presenter/DTO-mapper từng use case · event bus · CQRS full (chỉ summary table) · package riêng từng context · DI container.
