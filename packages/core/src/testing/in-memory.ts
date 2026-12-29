import type { AgencyId } from "../shared-kernel/ids";
import { BrandTokens } from "../invitation/value-objects";
import type { Clock, Hasher, IdFactory } from "../shared/ports";
import type { AdminUserRecord, AdminUserRepository, AgencyProfileRepository } from "../agency/ports";
import { AgencyProfile } from "../agency/entities";
import type { InvitationAdminRow, InvitationRepository, ShowcaseInvitationRow } from "../invitation/ports";
import type { Invitation } from "../invitation/entities";
import type {
  GuestResponseRepository,
  InvitationSummary,
  SummaryStore,
  ViewStore,
} from "../guest-response/ports";
import type { GuestResponse } from "../guest-response/entities";
import { computeSummary } from "../guest-response/summary";
import type { LicenseStatus, LicenseVerifier } from "../licensing/ports";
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

export function makeSequentialIdFactory(): IdFactory {
  let n = 0;
  return () => `id-${++n}`;
}

export const sequentialIdFactory: IdFactory = makeSequentialIdFactory();

export class InMemoryInvitationRepository implements InvitationRepository {
  private byKey = new Map<string, Invitation>();
  private byIdMap = new Map<string, Invitation>();

  private static slugKey(slug: string, agencyId: AgencyId): string {
    return `${agencyId}::${slug}`;
  }

  async bySlug(slug: string, agencyId: AgencyId): Promise<Invitation | null> {
    return this.byKey.get(InMemoryInvitationRepository.slugKey(slug, agencyId)) ?? null;
  }

  async byId(id: string, agencyId: AgencyId): Promise<Invitation | null> {
    const found = this.byIdMap.get(id);
    return found && found.agencyId === agencyId ? found : null;
  }

  async save(inv: Invitation): Promise<void> {
    this.byKey.set(InMemoryInvitationRepository.slugKey(inv.slug.toString(), inv.agencyId), inv);
    this.byIdMap.set(inv.id, inv);
  }

  async listForAdmin(agencyId: AgencyId): Promise<InvitationAdminRow[]> {
    return [...this.byIdMap.values()]
      .filter((inv) => inv.agencyId === agencyId)
      .map((inv) => ({
        id: inv.id,
        slug: inv.slug.toString(),
        coupleNames: `${inv.couple.brideName} ${inv.couple.groomName}`.trim(),
        status: inv.status,
        weddingDate: inv.couple.weddingDate.valueOf(),
      }));
  }

  async slugExists(slug: string, agencyId: AgencyId): Promise<boolean> {
    return this.byKey.has(InMemoryInvitationRepository.slugKey(slug, agencyId));
  }

  async listShowcase(agencyId: AgencyId): Promise<ShowcaseInvitationRow[]> {
    const out: ShowcaseInvitationRow[] = [];
    for (const inv of this.byIdMap.values()) {
      if (inv.agencyId !== agencyId || inv.status !== "published" || !inv.showcase) continue;
      const hero = inv.config.sections.find((s) => s.kind === "hero");
      out.push({
        id: inv.id,
        slug: inv.slug.toString(),
        brideName: inv.couple.brideName,
        groomName: inv.couple.groomName,
        weddingDate: inv.couple.weddingDate.toString(),
        templateId: inv.templateId,
        coverImage: hero && hero.kind === "hero" ? hero.coverImage : "https://placehold.co/1080x1620",
      });
    }
    return out;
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
  constructor(private readonly current: LicenseStatus) {}
  async status(): Promise<LicenseStatus> {
    return this.current;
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
            enabledTemplates: [],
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

  async put(input: {
    id: string;
    agencyId: string;
    invitationId: string;
    kind: "image";
    buffer: Buffer;
    mime: string;
  }): Promise<MediaAsset> {
    const asset: MediaAsset = {
      id: input.id,
      agencyId: input.agencyId,
      invitationId: input.invitationId,
      kind: "image",
      key: `${input.invitationId}/${input.id}`,
      mime: input.mime,
      bytes: input.buffer.length,
      variants: [
        { key: `${input.invitationId}/${input.id}-1600`, width: 1600, label: "large" },
        { key: `${input.invitationId}/${input.id}-400`, width: 400, label: "thumb" },
      ],
      createdAt: new Date(),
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
