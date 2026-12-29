import { and, eq } from "drizzle-orm";
import type { Db } from "../db/client";
import {
  couples,
  guests as guestsTable,
  invitations,
} from "../db/schema";
import {
  Couple,
  EventInfo,
  Guest,
  Invitation,
  parseInvitationConfig,
  Slug,
  WeddingDate,
  type AgencyId,
  type InvitationAdminRow,
  type InvitationRepository,
  type ShowcaseInvitationRow,
} from "@wedding/core";

type EventJson = { label: string; datetime: string; location: string };

export class DrizzleInvitationRepository implements InvitationRepository {
  constructor(private readonly db: Db) {}

  async bySlug(slug: string, agencyId: AgencyId): Promise<Invitation | null> {
    const rows = await this.db.select().from(invitations).where(and(eq(invitations.slug, slug), eq(invitations.agencyId, agencyId))).limit(1);
    const row = rows[0];
    if (!row) return null;
    return this.hydrate(row.id, row);
  }

  async byId(id: string, agencyId: AgencyId): Promise<Invitation | null> {
    const rows = await this.db.select().from(invitations).where(and(eq(invitations.id, id), eq(invitations.agencyId, agencyId))).limit(1);
    const row = rows[0];
    if (!row) return null;
    return this.hydrate(id, row);
  }

  async save(inv: Invitation): Promise<void> {
    const eventsJson: EventJson[] = inv.events.map((e) => ({
      label: e.fields.label,
      datetime: e.fields.datetime.toISOString(),
      location: e.fields.location,
    }));
    await this.db.transaction(async (tx) => {
      await tx
        .insert(couples)
        .values({
          id: inv.couple.fields.id,
          agencyId: inv.agencyId,
          brideName: inv.couple.brideName,
          groomName: inv.couple.groomName,
          weddingDate: inv.couple.weddingDate.valueOf(),
          contact: inv.couple.fields.contact ?? null,
          events: eventsJson,
        })
        .onConflictDoUpdate({
          target: couples.id,
          set: {
            brideName: inv.couple.brideName,
            groomName: inv.couple.groomName,
            weddingDate: inv.couple.weddingDate.valueOf(),
            contact: inv.couple.fields.contact ?? null,
            events: eventsJson,
          },
        });

      await tx
        .insert(invitations)
        .values({
          id: inv.id,
          agencyId: inv.agencyId,
          coupleId: inv.couple.fields.id,
          slug: inv.slug.toString(),
          templateId: inv.templateId,
          config: inv.config,
          status: inv.status,
          showcase: inv.showcase,
          publishedAt: inv.publishedAt,
        })
        .onConflictDoUpdate({
          target: invitations.id,
          set: {
            slug: inv.slug.toString(),
            templateId: inv.templateId,
            config: inv.config,
            status: inv.status,
            showcase: inv.showcase,
            publishedAt: inv.publishedAt,
          },
        });

      await tx.delete(guestsTable).where(eq(guestsTable.invitationId, inv.id));
      if (inv.guests.length > 0) {
        await tx.insert(guestsTable).values(
          inv.guests.map((g) => ({
            id: g.id,
            agencyId: inv.agencyId,
            invitationId: g.invitationId,
            displayName: g.displayName,
            sortOrder: g.sortOrder,
            linkTokenHash: g.linkTokenHash,
            firstOpenedAt: g.firstOpenedAt,
          })),
        );
      }
    });
  }

  async listForAdmin(agencyId: AgencyId): Promise<InvitationAdminRow[]> {
    const rows = await this.db
      .select({
        id: invitations.id,
        slug: invitations.slug,
        status: invitations.status,
        weddingDate: couples.weddingDate,
        brideName: couples.brideName,
        groomName: couples.groomName,
      })
      .from(invitations)
      .innerJoin(couples, eq(couples.id, invitations.coupleId))
      .where(eq(invitations.agencyId, agencyId));
    return rows.map((r) => ({
      id: r.id,
      slug: r.slug,
      coupleNames: `${r.brideName} ${r.groomName}`.trim(),
      status: r.status === "published" ? "published" : "draft",
      weddingDate: r.weddingDate,
    }));
  }

  async listShowcase(agencyId: AgencyId): Promise<ShowcaseInvitationRow[]> {
    const rows = await this.db
      .select({
        id: invitations.id,
        slug: invitations.slug,
        templateId: invitations.templateId,
        config: invitations.config,
        weddingDate: couples.weddingDate,
        brideName: couples.brideName,
        groomName: couples.groomName,
      })
      .from(invitations)
      .innerJoin(couples, eq(couples.id, invitations.coupleId))
      .where(
        and(
          eq(invitations.agencyId, agencyId),
          eq(invitations.status, "published"),
          eq(invitations.showcase, true),
        ),
      );
    return rows.map((r) => {
      const cfg = parseInvitationConfig(r.config);
      const hero = cfg.sections.find((s) => s.kind === "hero");
      return {
        id: r.id,
        slug: r.slug,
        brideName: r.brideName,
        groomName: r.groomName,
        weddingDate: r.weddingDate,
        templateId: r.templateId,
        coverImage: hero && hero.kind === "hero" ? hero.coverImage : "https://placehold.co/1080x1620",
      };
    });
  }

  async slugExists(slug: string, agencyId: AgencyId): Promise<boolean> {
    const rows = await this.db
      .select({ id: invitations.id })
      .from(invitations)
      .where(and(eq(invitations.slug, slug), eq(invitations.agencyId, agencyId)))
      .limit(1);
    return rows.length > 0;
  }

  private async hydrate(_id: string, row: typeof invitations.$inferSelect): Promise<Invitation | null> {
    const coupleRows = await this.db.select().from(couples).where(eq(couples.id, row.coupleId)).limit(1);
    const c = coupleRows[0];
    if (!c) return null;
    const guestRows = await this.db.select().from(guestsTable).where(eq(guestsTable.invitationId, row.id)).orderBy(guestsTable.sortOrder);

    const invitation = Invitation.create({
      id: row.id,
      agencyId: row.agencyId,
      couple: new Couple({
        id: c.id,
        agencyId: c.agencyId,
        brideName: c.brideName,
        groomName: c.groomName,
        weddingDate: WeddingDate.from(c.weddingDate),
        contact: c.contact ?? undefined,
      }),
      slug: Slug.from(row.slug),
      templateId: row.templateId,
      config: parseInvitationConfig(row.config),
    });
    const events = ((c.events ?? []) as EventJson[])
      .map((e) => EventInfo.from(e.label, e.datetime, e.location));
    invitation.replaceEvents(events);
    for (const g of guestRows) {
      invitation.guests.push(new Guest(g.id, g.invitationId, g.displayName, g.sortOrder, g.linkTokenHash, g.firstOpenedAt));
    }
    if (row.status === "published") {
      invitation.status = "published";
      invitation.publishedAt = row.publishedAt;
    }
    invitation.showcase = row.showcase;
    return invitation;
  }
}
