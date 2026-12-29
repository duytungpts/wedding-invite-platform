import { and, eq } from "drizzle-orm";
import {
  parseSitePageContent,
  type AgencyId,
  type SitePageContent,
  type SitePageKey,
  type SitePageRepository,
} from "@wedding/core";
import type { Db } from "../db/client";
import { sitePages } from "../db/schema";

export class DrizzleSitePageRepository implements SitePageRepository {
  constructor(private readonly db: Db) {}

  async get(agencyId: AgencyId, pageKey: SitePageKey): Promise<SitePageContent | null> {
    const rows = await this.db
      .select()
      .from(sitePages)
      .where(and(eq(sitePages.agencyId, agencyId), eq(sitePages.pageKey, pageKey)))
      .limit(1);
    const row = rows[0];
    if (!row) return null;
    return parseSitePageContent(row.content);
  }

  async save(agencyId: AgencyId, pageKey: SitePageKey, content: SitePageContent): Promise<void> {
    await this.db
      .insert(sitePages)
      .values({ agencyId, pageKey, content })
      .onConflictDoUpdate({
        target: [sitePages.agencyId, sitePages.pageKey],
        set: { content },
      });
  }
}
