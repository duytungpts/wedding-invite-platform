import { and, desc, eq, sql, type SQL } from "drizzle-orm";
import type { Db } from "../db/client";
import { invitations } from "../db/schema";
import {
  statusOf,
  type AgencyId,
  type Invitation,
  type InvitationAdminRow,
  type InvitationContent,
  type InvitationRepository,
  type PublishedCard,
  type ShowcaseRow,
} from "@wedding/core";

type Row = typeof invitations.$inferSelect;

const toEntity = (r: Row): Invitation => ({
  id: r.id,
  agencyId: r.agencyId,
  slug: r.slug,
  templateKey: r.templateKey,
  draft: r.draft,
  revision: r.revision,
  published: r.published,
  publishedAt: r.publishedAt,
  review: r.reviewToken && r.reviewExpiresAt ? { token: r.reviewToken, expiresAt: r.reviewExpiresAt } : null,
});

export const coupleNames = (c: InvitationContent) => `${c.couple.bride.name || "Cô dâu"} và ${c.couple.groom.name || "Chú rể"}`;

export class DrizzleInvitationRepository implements InvitationRepository {
  constructor(private readonly db: Db) {}

  private async one(agencyId: AgencyId, where: SQL): Promise<Invitation | null> {
    const rows = await this.db.select().from(invitations).where(and(eq(invitations.agencyId, agencyId), where)).limit(1);
    return rows[0] ? toEntity(rows[0]) : null;
  }

  bySlug(slug: string, agencyId: AgencyId): Promise<Invitation | null> {
    return this.one(agencyId, eq(invitations.slug, slug));
  }

  byId(id: string, agencyId: AgencyId): Promise<Invitation | null> {
    return this.one(agencyId, eq(invitations.id, id));
  }

  byReviewToken(token: string, agencyId: AgencyId): Promise<Invitation | null> {
    return this.one(agencyId, eq(invitations.reviewToken, token));
  }

  async slugExists(slug: string, agencyId: AgencyId): Promise<boolean> {
    return (await this.bySlug(slug, agencyId)) !== null;
  }

  async create(inv: Invitation): Promise<void> {
    await this.db.insert(invitations).values({
      id: inv.id,
      agencyId: inv.agencyId,
      slug: inv.slug,
      templateKey: inv.templateKey,
      weddingDate: inv.draft.couple.weddingDate,
      draft: inv.draft,
      revision: inv.revision,
      published: inv.published,
      publishedAt: inv.publishedAt,
      firstPublishedAt: inv.publishedAt,
      reviewToken: inv.review?.token ?? null,
      reviewExpiresAt: inv.review?.expiresAt ?? null,
    });
  }

  async saveDraft(input: { id: string; agencyId: AgencyId; baseRevision: number; templateKey: string; draft: InvitationContent }): Promise<number | null> {
    const rows = await this.db
      .update(invitations)
      .set({
        draft: input.draft,
        templateKey: input.templateKey,
        weddingDate: input.draft.couple.weddingDate,
        revision: sql`${invitations.revision} + 1`,
      })
      .where(and(eq(invitations.id, input.id), eq(invitations.agencyId, input.agencyId), eq(invitations.revision, input.baseRevision)))
      .returning({ revision: invitations.revision });
    return rows[0]?.revision ?? null;
  }

  async publish(input: { id: string; agencyId: AgencyId; card: PublishedCard; at: Date }): Promise<boolean> {
    const rows = await this.db
      .update(invitations)
      .set({ published: input.card, publishedAt: input.at, firstPublishedAt: sql`coalesce(${invitations.firstPublishedAt}, ${input.at.toISOString()}::timestamptz)` })
      .where(and(eq(invitations.id, input.id), eq(invitations.agencyId, input.agencyId), eq(invitations.revision, input.card.revision)))
      .returning({ id: invitations.id });
    return rows.length > 0;
  }

  async setReview(id: string, agencyId: AgencyId, review: { token: string; expiresAt: Date }): Promise<void> {
    await this.db
      .update(invitations)
      .set({ reviewToken: review.token, reviewExpiresAt: review.expiresAt })
      .where(and(eq(invitations.id, id), eq(invitations.agencyId, agencyId)));
  }

  async listForAdmin(agencyId: AgencyId): Promise<InvitationAdminRow[]> {
    const rows = await this.db.select().from(invitations).where(eq(invitations.agencyId, agencyId)).orderBy(desc(invitations.createdAt));
    return rows.map((r) => ({
      id: r.id,
      slug: r.slug,
      coupleNames: coupleNames(r.draft),
      status: statusOf(r),
      weddingDate: r.weddingDate,
    }));
  }

  async setShowcase(id: string, agencyId: AgencyId, on: boolean): Promise<void> {
    await this.db.update(invitations).set({ showcase: on }).where(and(eq(invitations.id, id), eq(invitations.agencyId, agencyId)));
  }

  async listShowcase(agencyId: AgencyId): Promise<ShowcaseRow[]> {
    const rows = await this.db.select().from(invitations).where(and(eq(invitations.agencyId, agencyId), eq(invitations.showcase, true)));
    return rows.flatMap((r) =>
      r.published
        ? [{
            id: r.id,
            coupleNames: coupleNames(r.published.content),
            weddingDate: r.published.content.couple.weddingDate,
            coverAssetId: r.published.content.photos.find((p) => p.role === "cover")?.assetId ?? null,
          }]
        : [],
    );
  }
}
