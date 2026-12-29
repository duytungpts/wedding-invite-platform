import { sql } from "drizzle-orm";
import type { Db } from "../db/client";
import { viewEvents } from "../db/schema";
import type { ViewStore } from "@wedding/core";

export class DrizzleViewStore implements ViewStore {
  constructor(private readonly db: Db) {}

  async incrementDay(agencyId: string, invitationId: string, dayIso: string): Promise<void> {
    await this.db
      .insert(viewEvents)
      .values({ agencyId, invitationId, day: dayIso, count: 1 })
      .onConflictDoUpdate({
        target: [viewEvents.agencyId, viewEvents.invitationId, viewEvents.day],
        set: { count: sql`${viewEvents.count} + 1` },
      });
  }
}
