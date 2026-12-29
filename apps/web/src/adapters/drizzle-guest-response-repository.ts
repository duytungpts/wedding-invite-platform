import { eq, sql } from "drizzle-orm";
import type { Db } from "../db/client";
import { guestResponses } from "../db/schema";
import { GuestResponse, type GuestResponseRepository } from "@wedding/core";

type Row = typeof guestResponses.$inferSelect;

function toEntity(row: Row): GuestResponse {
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

export class DrizzleGuestResponseRepository implements GuestResponseRepository {
  constructor(private readonly db: Db) {}

  async appendOrReplaceGuestResponse(resp: GuestResponse): Promise<void> {
    const guestId = resp.source.kind === "guest" ? resp.source.guestId : null;
    if (guestId === null) {
      await this.append(resp);
      return;
    }
    // Upsert nguyên tử (I4): 2 request song song cùng guest → 1 row, không 500 qua 23505
    await this.db
      .insert(guestResponses)
      .values({
        id: resp.id,
        agencyId: resp.agencyId,
        invitationId: resp.invitationId,
        guestId,
        type: resp.type,
        attending: resp.attending,
        partySize: resp.partySize,
        senderName: resp.senderName,
        message: resp.message,
        approved: resp.approved,
        ipHash: resp.ipHash,
        createdAt: resp.createdAt,
      })
      .onConflictDoUpdate({
        target: [guestResponses.invitationId, guestResponses.guestId],
        targetWhere: sql`type = 'rsvp'`,
        set: {
          attending: resp.attending,
          partySize: resp.partySize,
          senderName: resp.senderName,
          message: resp.message,
          createdAt: resp.createdAt,
        },
      });
  }

  async append(resp: GuestResponse): Promise<void> {
    await this.insert(resp, resp.source.kind === "guest" ? resp.source.guestId : null);
  }

  async update(resp: GuestResponse): Promise<void> {
    await this.db
      .update(guestResponses)
      .set({
        attending: resp.attending,
        partySize: resp.partySize,
        senderName: resp.senderName,
        message: resp.message,
        approved: resp.approved,
        createdAt: resp.createdAt,
      })
      .where(eq(guestResponses.id, resp.id));
  }

  async listByInvitation(invitationId: string): Promise<GuestResponse[]> {
    const rows = await this.db
      .select()
      .from(guestResponses)
      .where(eq(guestResponses.invitationId, invitationId))
      .orderBy(guestResponses.createdAt);
    return rows.map(toEntity);
  }

  private async insert(resp: GuestResponse, guestId: string | null): Promise<void> {
    await this.db.insert(guestResponses).values({
      id: resp.id,
      agencyId: resp.agencyId,
      invitationId: resp.invitationId,
      guestId,
      type: resp.type,
      attending: resp.attending,
      partySize: resp.partySize,
      senderName: resp.senderName,
      message: resp.message,
      approved: resp.approved,
      ipHash: resp.ipHash,
      createdAt: resp.createdAt,
    });
  }
}
