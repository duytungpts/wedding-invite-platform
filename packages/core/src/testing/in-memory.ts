import type { AgencyId } from "../shared-kernel/ids";
import { BrandTokens } from "../invitation/value-objects";
import type { Clock, Hasher, IdFactory } from "../shared/ports";
import type { AdminUserRecord, AdminUserRepository, AgencyProfileRepository } from "../agency/ports";
import { AgencyProfile } from "../agency/entities";
import type { GuestRepository, InvitationAdminRow, InvitationRepository, ShowcaseRow } from "../invitation/ports";
import { statusOf, type Guest, type Invitation, type PublishedCard } from "../invitation/entities";
import type { InvitationContent } from "../shared-kernel/content.schema";
import { NEUTRAL } from "../card/color";
import type {
  GuestResponseRepository,
  InvitationSummary,
  SummaryStore,
  ViewStore,
} from "../guest-response/ports";
import type { GuestResponse } from "../guest-response/entities";
import { computeSummary } from "../guest-response/summary";
import { templateIds } from "../card/templates";
import type { Entitlements, LicenseStatus, LicenseVerifier } from "../licensing/ports";
import type { MediaAsset, MediaStore } from "../media/ports";
import type { SitePageContent, SitePageKey } from "../shared-kernel/site-page.schema";
import type { ContactLead, ContactLeadsRepository, SitePageRepository } from "../site/ports";

// Test doubles dùng chung cho use-case tests và seed dev. KHÔNG chứa business logic.

export class FixedClock implements Clock {
  constructor(private current: Date) {}
  now(): Date {
    return new Date(this.current.getTime());
  }
  setTo(d: Date): void {
    this.current = new Date(d.getTime());
  }
}

/** Mã giả theo thứ tự, đủ độ dài yêu cầu. */
export function makeSequentialCodeFactory(): (length: number) => string {
  let n = 0;
  return (length) => String(++n).padStart(length, "a");
}

export function makeSequentialIdFactory(): IdFactory {
  let n = 0;
  return () => `id-${++n}`;
}

export const sequentialIdFactory: IdFactory = makeSequentialIdFactory();

/** Mỗi lần đọc trả một bản sao, giống CSDL: sửa bản đã đọc không làm đổi kho. */
export class InMemoryInvitationRepository implements InvitationRepository {
  private rows = new Map<string, Invitation>();

  private find(agencyId: AgencyId, match: (inv: Invitation) => boolean): Invitation | null {
    const row = [...this.rows.values()].find((r) => r.agencyId === agencyId && match(r));
    return row ? structuredClone(row) : null;
  }

  async bySlug(slug: string, agencyId: AgencyId): Promise<Invitation | null> {
    return this.find(agencyId, (r) => r.slug === slug);
  }

  async byId(id: string, agencyId: AgencyId): Promise<Invitation | null> {
    return this.find(agencyId, (r) => r.id === id);
  }

  async byReviewToken(token: string, agencyId: AgencyId): Promise<Invitation | null> {
    return this.find(agencyId, (r) => r.review?.token === token);
  }

  async slugExists(slug: string, agencyId: AgencyId): Promise<boolean> {
    return this.find(agencyId, (r) => r.slug === slug) !== null;
  }

  async create(inv: Invitation): Promise<void> {
    this.rows.set(inv.id, structuredClone(inv));
  }

  async saveDraft(input: { id: string; agencyId: AgencyId; baseRevision: number; templateKey: string; draft: InvitationContent }): Promise<number | null> {
    const row = this.rows.get(input.id);
    if (!row || row.agencyId !== input.agencyId || row.revision !== input.baseRevision) return null;
    row.draft = structuredClone(input.draft);
    row.templateKey = input.templateKey;
    return ++row.revision;
  }

  async publish(input: { id: string; agencyId: AgencyId; card: PublishedCard; at: Date }): Promise<boolean> {
    const row = this.rows.get(input.id);
    if (!row || row.agencyId !== input.agencyId || row.revision !== input.card.revision) return false;
    row.published = structuredClone(input.card);
    row.publishedAt = input.at;
    return true;
  }

  async setReview(id: string, agencyId: AgencyId, review: { token: string; expiresAt: Date }): Promise<void> {
    const row = this.rows.get(id);
    if (row?.agencyId === agencyId) row.review = { ...review };
  }

  async listForAdmin(agencyId: AgencyId): Promise<InvitationAdminRow[]> {
    return [...this.rows.values()]
      .filter((r) => r.agencyId === agencyId)
      .map((r) => ({
        id: r.id,
        slug: r.slug,
        coupleNames: `${r.draft.couple.bride.name} và ${r.draft.couple.groom.name}`,
        status: statusOf(r),
        weddingDate: r.draft.couple.weddingDate,
      }));
  }

  async listShowcase(): Promise<ShowcaseRow[]> {
    return [];
  }

  async setShowcase(): Promise<void> {}
}

export class InMemoryGuestRepository implements GuestRepository {
  readonly rows: Guest[] = [];

  async list(invitationId: string): Promise<Guest[]> {
    return this.rows.filter((g) => g.invitationId === invitationId).map((g) => ({ ...g }));
  }

  async byKey(invitationId: string, key: string): Promise<Guest | null> {
    return (await this.list(invitationId)).find((g) => g.key === key) ?? null;
  }

  async add(_agencyId: AgencyId, guests: Guest[]): Promise<void> {
    this.rows.push(...guests.map((g) => ({ ...g })));
  }

  async markOpened(guestId: string, at: Date): Promise<void> {
    const g = this.rows.find((x) => x.id === guestId);
    if (g && !g.firstOpenedAt) g.firstOpenedAt = at;
  }
}

export class InMemoryGuestResponseRepository implements GuestResponseRepository {
  private rows: GuestResponse[] = [];

  async appendOrReplaceGuestResponse(resp: GuestResponse): Promise<void> {
    const guestId = resp.source.kind === "guest" ? resp.source.guestId : null;
    if (guestId === null) {
      await this.append(resp);
      return;
    }
    const idx = this.rows.findIndex(
      (r) =>
        r.invitationId === resp.invitationId &&
        r.type === resp.type &&
        r.source.kind === "guest" &&
        r.source.guestId === guestId,
    );
    if (idx >= 0) {
      this.rows[idx] = resp;
    } else {
      this.rows.push(resp);
    }
  }

  async append(resp: GuestResponse): Promise<void> {
    this.rows.push(resp);
  }

  async update(resp: GuestResponse): Promise<void> {
    const idx = this.rows.findIndex((r) => r.id === resp.id);
    if (idx >= 0) {
      this.rows[idx] = resp;
    }
  }

  async listByInvitation(invitationId: string): Promise<GuestResponse[]> {
    return this.rows.filter((r) => r.invitationId === invitationId);
  }
}

export class InMemorySummaryStore implements SummaryStore {
  private counts = new Map<string, InvitationSummary>();

  constructor(private readonly responses: GuestResponseRepository) {}

  async recount(invitationId: string): Promise<void> {
    const rows = await this.responses.listByInvitation(invitationId);
    this.counts.set(invitationId, computeSummary(rows));
  }

  async get(invitationId: string): Promise<InvitationSummary> {
    return this.counts.get(invitationId) ?? { rsvpYes: 0, rsvpNo: 0, wishes: 0 };
  }
}

export class InMemoryViewStore implements ViewStore {
  readonly days = new Map<string, number>();

  async incrementDay(agencyId: string, invitationId: string, dayIso: string): Promise<void> {
    const key = `${agencyId}::${invitationId}::${dayIso}`;
    this.days.set(key, (this.days.get(key) ?? 0) + 1);
  }
}

export { InMemoryRateLimiter } from "../shared/rate-limiter";
import { InMemoryRateLimiter as _RateLimiter } from "../shared/rate-limiter";
void _RateLimiter;

export class StaticLicenseVerifier implements LicenseVerifier {
  constructor(
    private readonly current: LicenseStatus,
    private readonly templates: string[] = templateIds(),
  ) {}
  async status(): Promise<LicenseStatus> {
    return this.current;
  }
  async entitlements(): Promise<Entitlements> {
    return { status: this.current, plan: null, expiresAt: null, quotaBytes: null, templates: this.templates, owned: {} };
  }
}

export class InMemoryAdminUserRepository implements AdminUserRepository {
  private byEmail = new Map<string, AdminUserRecord>();

  async findByEmail(email: string): Promise<AdminUserRecord | null> {
    return this.byEmail.get(email.toLowerCase()) ?? null;
  }

  async save(user: AdminUserRecord): Promise<void> {
    this.byEmail.set(user.email.toLowerCase(), user);
  }
}

export class InMemoryAgencyProfileRepository implements AgencyProfileRepository {
  private profile: AgencyProfile;

  constructor(initial: AgencyProfile | AgencyId) {
    this.profile =
      typeof initial === "string"
        ? AgencyProfile.from({
            agencyId: initial,
            name: "",
            logoKey: null,
            brand: BrandTokens.from("#a63d5f", "#111111"),
            hiddenTemplates: [],
            domain: null,
          })
        : initial;
  }

  async get(): Promise<AgencyProfile> {
    return this.profile;
  }

  async save(profile: AgencyProfile): Promise<void> {
    this.profile = profile;
  }

  async setTemplateHidden(templateId: string, hidden: boolean): Promise<void> {
    const rest = this.profile.hiddenTemplates.filter((id) => id !== templateId);
    this.profile = AgencyProfile.from({ ...this.profile, hiddenTemplates: hidden ? [...rest, templateId] : rest });
  }
}

// Hasher thật dùng argon2 (apps/web); test dùng fake nhanh, độ trễ thấp.
export class FakeHasher implements Hasher {
  async hash(plain: string): Promise<string> {
    return `fake:${Buffer.from(plain).toString("base64url")}`;
  }

  async verify(plain: string, hash: string): Promise<boolean> {
    return hash === `fake:${Buffer.from(plain).toString("base64url")}`;
  }
}

export class InMemoryMediaStore implements MediaStore {
  readonly assets: MediaAsset[] = [];

  async put(input: { id: string; agencyId: string; invitationId: string; buffer: Buffer }): Promise<MediaAsset> {
    const asset: MediaAsset = {
      id: input.id,
      agencyId: input.agencyId,
      invitationId: input.invitationId,
      width: 900,
      height: 1200,
      bytes: input.buffer.length,
      variants: [{ key: `${input.invitationId}/${input.id}-900.webp`, width: 900 }],
      palette: NEUTRAL,
      createdAt: new Date(0),
    };
    this.assets.push(asset);
    return asset;
  }

  async listByInvitation(invitationId: string): Promise<MediaAsset[]> {
    return this.assets.filter((a) => a.invitationId === invitationId);
  }

  async totalBytes(): Promise<number> {
    return this.assets.reduce((sum, a) => sum + a.bytes, 0);
  }

  async delete(invitationId: string, id: string): Promise<boolean> {
    const idx = this.assets.findIndex((a) => a.invitationId === invitationId && a.id === id);
    if (idx === -1) return false;
    this.assets.splice(idx, 1);
    return true;
  }
}

export class InMemorySitePageRepository implements SitePageRepository {
  private pages = new Map<string, SitePageContent>();

  async get(agencyId: AgencyId, pageKey: SitePageKey): Promise<SitePageContent | null> {
    return this.pages.get(`${agencyId}:${pageKey}`) ?? null;
  }

  async save(agencyId: AgencyId, pageKey: SitePageKey, content: SitePageContent): Promise<void> {
    this.pages.set(`${agencyId}:${pageKey}`, content);
  }
}

export class InMemoryContactLeadsRepository implements ContactLeadsRepository {
  readonly items: ContactLead[] = [];

  async append(lead: ContactLead): Promise<void> {
    this.items.push(lead);
  }

  async list(agencyId: AgencyId): Promise<ContactLead[]> {
    return this.items
      .filter((l) => l.agencyId === agencyId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }
}
export * from "./fixtures";
