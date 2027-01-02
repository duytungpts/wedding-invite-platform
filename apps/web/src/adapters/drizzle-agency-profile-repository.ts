import { eq, sql } from "drizzle-orm";
import type { Db } from "../db/client";
import { agencyProfile } from "../db/schema";
import { AgencyProfile, BrandTokens, NO_CONTACT, type AgencyProfileRepository } from "@wedding/core";
import { agencyIdFromEnv } from "./drizzle-admin-user-repository";

export class DrizzleAgencyProfileRepository implements AgencyProfileRepository {
  constructor(
    private readonly db: Db,
    private readonly agencyId: string = agencyIdFromEnv(),
  ) {}

  async get(): Promise<AgencyProfile> {
    const rows = await this.db.select().from(agencyProfile).where(eq(agencyProfile.agencyId, this.agencyId)).limit(1);
    const row = rows[0];
    if (!row) {
      return AgencyProfile.from({
        agencyId: this.agencyId,
        name: "",
        logoKey: null,
        brand: BrandTokens.from("#a63d5f", "#111111"),
        hiddenTemplates: [],
        domain: null,
      });
    }
    return AgencyProfile.from({
      agencyId: row.agencyId,
      name: row.name,
      logoKey: row.logoKey,
      brand: BrandTokens.from(row.brandPrimary, row.brandSecondary),
      hiddenTemplates: row.hiddenTemplates,
      domain: row.domain,
      contact: { ...NO_CONTACT, ...row.contact },
    });
  }

  async save(profile: AgencyProfile): Promise<void> {
    await this.db
      .insert(agencyProfile)
      .values({
        agencyId: profile.agencyId,
        name: profile.name,
        logoKey: profile.logoKey,
        brandPrimary: profile.brand.primary,
        brandSecondary: profile.brand.secondary,
        hiddenTemplates: [...profile.hiddenTemplates],
        domain: profile.domain,
        contact: profile.contact,
      })
      .onConflictDoUpdate({
        target: agencyProfile.agencyId,
        set: {
          name: profile.name,
          logoKey: profile.logoKey,
          brandPrimary: profile.brand.primary,
          brandSecondary: profile.brand.secondary,
          domain: profile.domain,
          contact: profile.contact,
        },
      });
  }

  /** Đổi ngay trong CSDL để hai lần bấm liền nhau không ghi đè nhau. */
  async setTemplateHidden(templateId: string, hidden: boolean): Promise<void> {
    const rest = sql`array_remove(${agencyProfile.hiddenTemplates}, ${templateId})`;
    await this.db
      .update(agencyProfile)
      .set({ hiddenTemplates: hidden ? sql`array_append(${rest}, ${templateId})` : rest })
      .where(eq(agencyProfile.agencyId, this.agencyId));
  }
}
