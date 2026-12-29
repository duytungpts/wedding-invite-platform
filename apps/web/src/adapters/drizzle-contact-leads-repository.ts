import { desc, eq } from "drizzle-orm";
import type { AgencyId, ContactLead, ContactLeadsRepository } from "@wedding/core";
import type { Db } from "../db/client";
import { contactLeads } from "../db/schema";

export class DrizzleContactLeadsRepository implements ContactLeadsRepository {
  constructor(private readonly db: Db) {}

  async append(lead: ContactLead): Promise<void> {
    await this.db.insert(contactLeads).values({
      id: lead.id,
      agencyId: lead.agencyId,
      name: lead.name,
      phone: lead.phone,
      message: lead.message,
      createdAt: lead.createdAt,
    });
  }

  async list(agencyId: AgencyId): Promise<ContactLead[]> {
    const rows = await this.db
      .select()
      .from(contactLeads)
      .where(eq(contactLeads.agencyId, agencyId))
      .orderBy(desc(contactLeads.createdAt));
    return rows.map((r) => ({
      id: r.id,
      agencyId: r.agencyId,
      name: r.name,
      phone: r.phone,
      message: r.message,
      createdAt: r.createdAt,
    }));
  }
}
