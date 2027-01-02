import { eq } from "drizzle-orm";
import type { Db } from "../db/client";
import { entitlementSnapshot } from "../db/schema";
import type { EntitlementSnapshot, EntitlementSnapshotStore } from "./license";

export class DrizzleLicenseSnapshotStore implements EntitlementSnapshotStore {
  constructor(
    private readonly db: Db,
    private readonly agencyId: string,
  ) {}

  async get(): Promise<EntitlementSnapshot | null> {
    const rows = await this.db.select().from(entitlementSnapshot).where(eq(entitlementSnapshot.agencyId, this.agencyId)).limit(1);
    return rows[0] ?? null;
  }

  async save(s: EntitlementSnapshot): Promise<void> {
    await this.db
      .insert(entitlementSnapshot)
      .values({ agencyId: this.agencyId, ...s })
      .onConflictDoUpdate({ target: entitlementSnapshot.agencyId, set: s });
  }
}
