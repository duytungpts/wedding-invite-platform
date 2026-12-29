import { eq, sql } from "drizzle-orm";
import type { Db } from "../db/client";
import { adminUsers } from "../db/schema";
import type { AdminUserRecord, AdminUserRepository } from "@wedding/core";

export class DrizzleAdminUserRepository implements AdminUserRepository {
  constructor(private readonly db: Db) {}

  async findByEmail(email: string): Promise<AdminUserRecord | null> {
    const rows = await this.db
      .select()
      .from(adminUsers)
      .where(sql`lower(${adminUsers.email}) = ${email.toLowerCase()}`)
      .limit(1);
    const row = rows[0];
    return row ? { id: row.id, email: row.email, passwordHash: row.passwordHash } : null;
  }

  async save(user: AdminUserRecord): Promise<void> {
    await this.db
      .insert(adminUsers)
      .values({
        id: user.id,
        agencyId: agencyIdFromEnv(),
        email: user.email.toLowerCase(),
        passwordHash: user.passwordHash,
      })
      .onConflictDoUpdate({
        target: adminUsers.id,
        set: { email: user.email.toLowerCase(), passwordHash: user.passwordHash },
      });
  }
}

export function agencyIdFromEnv(): string {
  return process.env.AGENCY_ID ?? "local";
}
