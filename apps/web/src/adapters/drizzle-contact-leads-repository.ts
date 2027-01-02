import { desc, eq } from "drizzle-orm";
import type { AgencyId, ContactLead, ContactLeadsRepository } from "@wedding/core";
import type { Db } from "../db/client";
import { contactLeads } from "../db/schema";

export class DrizzleContactLeadsRepository implements ContactLeadsRepository {
  constructor(private readonly db: Db) {}

  async append(lead: ContactLead): Promise<void> {
    await this.db.insert(contactLeads).values(lead);
  }

  async list(agencyId: AgencyId): Promise<ContactLead[]> {
    return this.db.select().from(contactLeads).where(eq(contactLeads.agencyId, agencyId)).orderBy(desc(contactLeads.createdAt));
  }
}
