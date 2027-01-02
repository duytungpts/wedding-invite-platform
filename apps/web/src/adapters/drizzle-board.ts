import { and, count, countDistinct, eq, inArray, sql } from "drizzle-orm";
import type { AgencyId } from "@wedding/core";
import type { Db } from "../db/client";
import { guestResponses, guests, invitations, mediaAssets } from "../db/schema";
import type { BoardCard } from "../lib/board";
import { coupleNames } from "./drizzle-invitation-repository";

/** Dữ liệu cho màn hình danh sách thiệp, đọc một lượt cho mọi thiệp. */
export class DrizzleBoard {
  constructor(private readonly db: Db) {}

  async cards(agencyId: AgencyId): Promise<BoardCard[]> {
    const rows = await this.db.select().from(invitations).where(eq(invitations.agencyId, agencyId));
    const coverOf = (r: (typeof rows)[number]) => r.draft.photos.find((p) => p.role === "cover")?.assetId;
    const covers = rows.flatMap((r) => coverOf(r) ?? []);
    const [assets, invited, replied, waiting] = await Promise.all([
      covers.length ? this.db.select({ id: mediaAssets.id, variants: mediaAssets.variants }).from(mediaAssets).where(inArray(mediaAssets.id, covers)) : [],
      this.db.select({ id: guests.invitationId, n: count() }).from(guests).where(eq(guests.agencyId, agencyId)).groupBy(guests.invitationId),
      this.db
        .select({
          id: guestResponses.invitationId,
          n: countDistinct(guestResponses.guestId),
          replies: count(),
          people: sql<number>`coalesce(sum(${guestResponses.partySize}) filter (where ${guestResponses.attending}), 0)`.mapWith(Number),
        })
        .from(guestResponses)
        .where(and(eq(guestResponses.agencyId, agencyId), eq(guestResponses.type, "rsvp")))
        .groupBy(guestResponses.invitationId),
      this.db
        .select({ id: guestResponses.invitationId, n: count() })
        .from(guestResponses)
        .where(and(eq(guestResponses.agencyId, agencyId), eq(guestResponses.type, "wish"), eq(guestResponses.approved, false)))
        .groupBy(guestResponses.invitationId),
    ]);
    const of = (list: { id: string; n: number }[], id: string) => list.find((x) => x.id === id)?.n ?? 0;
    return rows.map((r) => {
      const cover = assets.find((a) => a.id === coverOf(r));
      return {
        id: r.id,
        coupleNames: coupleNames(r.draft),
        weddingDate: r.weddingDate,
        templateKey: r.templateKey,
        cover: cover ? `/media/${cover.variants[0]!.key}` : null,
        published: r.published !== null,
        edited: r.published !== null && r.published.revision < r.revision,
        guests: of(invited, r.id),
        replied: of(replied, r.id),
        replies: replied.find((x) => x.id === r.id)?.replies ?? 0,
        people: replied.find((x) => x.id === r.id)?.people ?? 0,
        wishesWaiting: of(waiting, r.id),
      };
    });
  }
}
