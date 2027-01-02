import type { AgencyId } from "../shared-kernel/ids";
import { emptyContent, parseContent, publishProblems, type InvitationContent, type PublishProblem } from "../shared-kernel/content.schema";
import { UnknownTemplateError } from "../agency/entities";
import { cardColors, type PhotoAsset } from "../card/compose";
import { findTemplate, templateKey, type TemplateManifest } from "../card/templates";
import type { Clock, IdFactory } from "../shared/ports";
import { AccessPolicy, assertAdminWrite, assertTemplateAllowed, type AccessDecision } from "../licensing/policy";
import type { LicenseVerifier } from "../licensing/ports";
import { lastCeremony, type Guest, type Invitation, type PublishedCard } from "./entities";
import { NotFoundError, SlugTakenError, StaleDraftError } from "./errors";
import type { GuestRepository, InvitationRepository } from "./ports";
import { Slug } from "./value-objects";

/** Sinh mã ngẫu nhiên khó đoán, chỉ gồm chữ và số dễ đọc. */
export type CodeFactory = (length: number) => string;

interface WriteDeps {
  repo: InvitationRepository;
  license: LicenseVerifier;
  clock: Clock;
}

export class IncompleteInvitationError extends Error {
  constructor(public readonly problems: PublishProblem[]) {
    super(`Còn ${problems.length} chỗ cần bổ sung.`);
    this.name = "IncompleteInvitationError";
  }
}

function template(key: string): TemplateManifest {
  const t = findTemplate(key);
  if (!t) throw new UnknownTemplateError(key);
  return t;
}

async function load(repo: InvitationRepository, id: string, agencyId: AgencyId): Promise<Invitation> {
  const inv = await repo.byId(id, agencyId);
  if (!inv) throw new NotFoundError("Không tìm thấy thiệp");
  return inv;
}

const SLUG_TAIL = 4;
const REVIEW_TOKEN_LENGTH = 24;
const REVIEW_TTL_MS = 30 * 24 * 60 * 60 * 1000;
const GUEST_KEY_LENGTH = 10;
const MAX_GUESTS = 1000;

export class CreateInvitation {
  constructor(private readonly deps: WriteDeps & { makeId: IdFactory; makeCode: CodeFactory }) {}

  async execute(input: {
    agencyId: AgencyId;
    brideName: string;
    groomName: string;
    weddingDate: string;
    templateId: string;
  }): Promise<{ invitationId: string; slug: string }> {
    await assertAdminWrite(this.deps.license, this.deps.clock);
    const t = template(input.templateId);
    await assertTemplateAllowed(this.deps.license, t.id);
    const draft = parseContent(emptyContent({ bride: input.brideName, groom: input.groomName, weddingDate: input.weddingDate }));
    const base = (Slug.slugify(`${draft.couple.bride.name} ${draft.couple.groom.name}`) || "thiep-cuoi").slice(0, 60);
    for (let attempt = 0; attempt < 5; attempt++) {
      const slug = `${base}-${this.deps.makeCode(SLUG_TAIL)}`;
      if (await this.deps.repo.slugExists(slug, input.agencyId)) continue;
      const id = this.deps.makeId();
      await this.deps.repo.create({
        id,
        agencyId: input.agencyId,
        slug,
        templateKey: templateKey(t),
        draft,
        revision: 1,
        published: null,
        publishedAt: null,
        review: null,
      });
      return { invitationId: id, slug };
    }
    throw new SlugTakenError(base);
  }
}

export class SaveDraft {
  constructor(private readonly deps: WriteDeps) {}

  async execute(input: {
    invitationId: string;
    agencyId: AgencyId;
    baseRevision: number;
    templateId: string;
    content: unknown;
  }): Promise<{ revision: number }> {
    await assertAdminWrite(this.deps.license, this.deps.clock);
    const t = template(input.templateId);
    const draft = parseContent(input.content);
    const inv = await load(this.deps.repo, input.invitationId, input.agencyId);
    // Mẫu thiệp đang dùng luôn sửa được, kể cả khi gói không còn mẫu đó
    if (inv.templateKey.split("@")[0] !== t.id) await assertTemplateAllowed(this.deps.license, t.id);
    const revision = await this.deps.repo.saveDraft({
      id: input.invitationId,
      agencyId: input.agencyId,
      baseRevision: input.baseRevision,
      templateKey: templateKey(t),
      draft,
    });
    if (revision === null) throw new StaleDraftError();
    return { revision };
  }
}

export class PublishInvitation {
  constructor(private readonly deps: WriteDeps & { assets: (invitationId: string) => Promise<ReadonlyMap<string, PhotoAsset>> }) {}

  async execute(input: { invitationId: string; agencyId: AgencyId; revision: number }): Promise<PublishedCard> {
    await assertAdminWrite(this.deps.license, this.deps.clock);
    const inv = await load(this.deps.repo, input.invitationId, input.agencyId);
    if (inv.revision !== input.revision) throw new StaleDraftError();
    const assets = await this.deps.assets(inv.id);
    // Ảnh bìa đã bị xóa khỏi kho thì coi như chưa chọn
    const content: InvitationContent = { ...inv.draft, photos: inv.draft.photos.filter((p) => assets.has(p.assetId)) };
    const problems = publishProblems(content);
    if (problems.length) throw new IncompleteInvitationError(problems);
    const card: PublishedCard = {
      content,
      templateKey: inv.templateKey,
      colors: cardColors(content, assets, template(inv.templateKey)),
      revision: inv.revision,
    };
    const done = await this.deps.repo.publish({ id: inv.id, agencyId: inv.agencyId, card, at: this.deps.clock.now() });
    if (!done) throw new StaleDraftError();
    return card;
  }
}

export class CreateReviewLink {
  constructor(private readonly deps: WriteDeps & { makeCode: CodeFactory }) {}

  /** Link mới thay link cũ, dùng được 30 ngày. */
  async execute(input: { invitationId: string; agencyId: AgencyId }): Promise<{ token: string; expiresAt: Date }> {
    await assertAdminWrite(this.deps.license, this.deps.clock);
    await load(this.deps.repo, input.invitationId, input.agencyId);
    const review = {
      token: this.deps.makeCode(REVIEW_TOKEN_LENGTH),
      expiresAt: new Date(this.deps.clock.now().getTime() + REVIEW_TTL_MS),
    };
    await this.deps.repo.setReview(input.invitationId, input.agencyId, review);
    return review;
  }
}

export class GetReviewInvitation {
  constructor(private readonly deps: Pick<WriteDeps, "repo" | "clock">) {}

  async execute(input: { token: string; agencyId: AgencyId }): Promise<Invitation | null> {
    if (input.token.length !== REVIEW_TOKEN_LENGTH) return null;
    const inv = await this.deps.repo.byReviewToken(input.token, input.agencyId);
    return inv?.review && inv.review.expiresAt > this.deps.clock.now() ? inv : null;
  }
}

export type PublicInvitation = Invitation & { published: PublishedCard };

export class GetPublicInvitation {
  constructor(private readonly deps: WriteDeps) {}

  async execute(input: { slug: string; agencyId: AgencyId }): Promise<{ invitation: PublicInvitation; decision: AccessDecision } | null> {
    const inv = await this.deps.repo.bySlug(input.slug, input.agencyId);
    if (!inv?.published) return null;
    const decision = AccessPolicy.decide(await this.deps.license.status(), this.deps.clock.now(), lastCeremony(inv.published.content));
    return { invitation: inv as PublicInvitation, decision };
  }
}

export class AddGuests {
  constructor(private readonly deps: WriteDeps & { guests: GuestRepository; makeId: IdFactory; makeCode: CodeFactory }) {}

  async execute(input: { invitationId: string; agencyId: AgencyId; names: string[] }): Promise<{ added: number; duplicates: number }> {
    await assertAdminWrite(this.deps.license, this.deps.clock);
    await load(this.deps.repo, input.invitationId, input.agencyId);
    const existing = await this.deps.guests.list(input.invitationId);
    const seen = new Set(existing.map((g) => g.name.toLowerCase()));
    const added: Guest[] = [];
    let duplicates = 0;
    for (const raw of input.names) {
      const name = raw.normalize("NFC").trim().replace(/\s+/g, " ").slice(0, 80);
      if (!name) continue;
      if (seen.has(name.toLowerCase())) {
        duplicates++;
        continue;
      }
      if (existing.length + added.length >= MAX_GUESTS) break;
      seen.add(name.toLowerCase());
      added.push({
        id: this.deps.makeId(),
        invitationId: input.invitationId,
        name,
        key: this.deps.makeCode(GUEST_KEY_LENGTH),
        firstOpenedAt: null,
      });
    }
    if (added.length) await this.deps.guests.add(input.agencyId, added);
    return { added: added.length, duplicates };
  }
}
