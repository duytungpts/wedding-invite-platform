import { eq } from "drizzle-orm";
import type { Db } from "../db/client";
import { guestResponses, invitationSummary } from "../db/schema";
import { computeSummary, GuestResponse, type SummaryStore } from "@wedding/core";

function toEntity(row: typeof guestResponses.$inferSelect): GuestResponse {
  return GuestResponse.rehydrate({
    id: row.id,
    agencyId: row.agencyId,
    invitationId: row.invitationId,
    type: row.type === "wish" ? "wish" : "rsvp",
    source:
      row.guestId !== null
        ? ({ kind: "guest", guestId: row.guestId } as const)
        : ({ kind: "anonymous" } as const),
    senderName: row.senderName,
    message: row.message,
    ipHash: row.ipHash,
    createdAt: row.createdAt,
    attending: row.attending,
    partySize: row.partySize,
    approved: row.approved,
  });
}

export class DrizzleSummaryStore implements SummaryStore {
  constructor(private readonly db: Db) {}

  async recount(invitationId: string): Promise<void> {
    const rows = await this.db.select().from(guestResponses).where(eq(guestResponses.invitationId, invitationId));
    const summary = computeSummary(rows.map(toEntity));
    await this.db
      .insert(invitationSummary)
      .values({
        invitationId,
        agencyId: rows[0]?.agencyId ?? "",
        ...summary,
      })
      .onConflictDoUpdate({
        target: invitationSummary.invitationId,
        set: summary,
      });
  }

  async get(invitationId: string): Promise<{ rsvpYes: number; rsvpNo: number; wishes: number }> {
    const rows = await this.db
      .select()
      .from(invitationSummary)
      .where(eq(invitationSummary.invitationId, invitationId))
      .limit(1);
    const row = rows[0];
    return row ? { rsvpYes: row.rsvpYes, rsvpNo: row.rsvpNo, wishes: row.wishes } : { rsvpYes: 0, rsvpNo: 0, wishes: 0 };
  }
}
