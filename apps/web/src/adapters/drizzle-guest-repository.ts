import { and, asc, eq, isNull } from "drizzle-orm";
import type { AgencyId, Guest, GuestRepository } from "@wedding/core";
import type { Db } from "../db/client";
import { guests } from "../db/schema";

type Row = typeof guests.$inferSelect;
const toEntity = (r: Row): Guest => ({
  id: r.id,
  invitationId: r.invitationId,
  name: r.displayName,
  key: r.linkKey,
  firstOpenedAt: r.firstOpenedAt,
});

export class DrizzleGuestRepository implements GuestRepository {
  constructor(private readonly db: Db) {}

  async list(invitationId: string): Promise<Guest[]> {
    const rows = await this.db.select().from(guests).where(eq(guests.invitationId, invitationId)).orderBy(asc(guests.sortOrder));
    return rows.map(toEntity);
  }

  async byKey(invitationId: string, key: string): Promise<Guest | null> {
    const rows = await this.db.select().from(guests).where(and(eq(guests.invitationId, invitationId), eq(guests.linkKey, key))).limit(1);
    return rows[0] ? toEntity(rows[0]) : null;
  }

  async add(agencyId: AgencyId, added: Guest[]): Promise<void> {
    const base = Date.now() % 1_000_000_000; // tăng dần để giữ thứ tự nhập giữa các lần dán
    await this.db.insert(guests).values(
      added.map((g, i) => ({
        id: g.id,
        agencyId,
        invitationId: g.invitationId,
        displayName: g.name,
        linkKey: g.key,
        sortOrder: base + i,
        firstOpenedAt: g.firstOpenedAt,
      })),
    );
  }

  async markOpened(guestId: string, at: Date): Promise<void> {
    await this.db.update(guests).set({ firstOpenedAt: at }).where(and(eq(guests.id, guestId), isNull(guests.firstOpenedAt)));
  }
}
