import { and, count, eq, gte, isNull, lt, sum } from "drizzle-orm";
import { monthRange, type AgencyId, type MonthReport, type ReportStore } from "@wedding/core";
import type { Db } from "../db/client";
import { contactLeads, guestResponses, invitations, viewEvents } from "../db/schema";
import { coupleNames } from "./drizzle-invitation-repository";

export class DrizzleReportStore implements ReportStore {
  constructor(private readonly db: Db) {}

  async month(agencyId: AgencyId, month: string): Promise<MonthReport> {
    const { from, to, firstDay, nextFirstDay } = monthRange(month);
    const website = isNull(contactLeads.sourceInvitationId);
    const [cards, views, replies, leads] = await Promise.all([
      this.db
        .select({ id: invitations.id, draft: invitations.draft, published: invitations.published, firstPublishedAt: invitations.firstPublishedAt })
        .from(invitations)
        .where(eq(invitations.agencyId, agencyId)),
      this.db
        .select({ id: viewEvents.invitationId, n: sum(viewEvents.count) })
        .from(viewEvents)
        .where(and(eq(viewEvents.agencyId, agencyId), gte(viewEvents.day, firstDay), lt(viewEvents.day, nextFirstDay)))
        .groupBy(viewEvents.invitationId),
      this.db
        .select({ id: guestResponses.invitationId, n: count() })
        .from(guestResponses)
        .where(and(eq(guestResponses.agencyId, agencyId), eq(guestResponses.type, "rsvp"), gte(guestResponses.createdAt, from), lt(guestResponses.createdAt, to)))
        .groupBy(guestResponses.invitationId),
      this.db
        .select({ website, n: count() })
        .from(contactLeads)
        .where(and(eq(contactLeads.agencyId, agencyId), gte(contactLeads.createdAt, from), lt(contactLeads.createdAt, to)))
        .groupBy(website),
    ]);
    const of = (rows: { id: string; n: unknown }[], id: string) => Number(rows.find((r) => r.id === id)?.n ?? 0);
    return {
      cards: cards
        .map((c) => ({
          invitationId: c.id,
          coupleNames: coupleNames(c.published?.content ?? c.draft),
          published: c.firstPublishedAt !== null && c.firstPublishedAt >= from && c.firstPublishedAt < to,
          views: of(views, c.id),
          replies: of(replies, c.id),
        }))
        .filter((c) => c.published || c.views || c.replies)
        .sort((a, b) => b.views - a.views),
      leads: { website: leads.find((l) => l.website)?.n ?? 0, card: leads.find((l) => !l.website)?.n ?? 0 },
    };
  }
}
