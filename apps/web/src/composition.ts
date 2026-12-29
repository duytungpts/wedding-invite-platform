import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { InMemoryRateLimiter, type Clock, type Hasher, type LicenseVerifier } from "@wedding/core";
import * as schema from "./db/schema";
import { ArgonHasher } from "./adapters/hashers";
import { EnvLicenseVerifier, WorkerLicenseVerifier } from "./adapters/license";
import { DrizzleAdminUserRepository } from "./adapters/drizzle-admin-user-repository";
import { DrizzleAgencyProfileRepository } from "./adapters/drizzle-agency-profile-repository";
import { DrizzleGuestResponseRepository } from "./adapters/drizzle-guest-response-repository";
import { DrizzleInvitationRepository } from "./adapters/drizzle-invitation-repository";
import { DrizzleSummaryStore } from "./adapters/drizzle-summary-store";
import { DrizzleViewStore } from "./adapters/drizzle-view-store";
import { DrizzleSitePageRepository } from "./adapters/drizzle-site-page-repository";
import { DrizzleContactLeadsRepository } from "./adapters/drizzle-contact-leads-repository";
import { resolveMediaRoot, SharpMediaStorage } from "./adapters/sharp-media-storage";

// COMPOSITION ROOT — nơi duy nhất biết concrete class. Pages/routes chỉ gọi getContainer() + use cases.

function build() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("Thiếu DATABASE_URL (kiểm tra apps/web/.env.local)");
  }
  if (!process.env.TOKEN_SECRET) {
    throw new Error("Thiếu TOKEN_SECRET — guest link sẽ ký bằng key rỗng (I1)");
  }
  const sql = postgres(url, { prepare: false });
  const db = drizzle(sql, { schema });
  const clock: Clock = { now: () => new Date() };
  const license: LicenseVerifier =
    process.env.LICENSE_WORKER_URL && process.env.LICENSE_KEY
      ? new WorkerLicenseVerifier({
          workerUrl: process.env.LICENSE_WORKER_URL,
          licenseKey: process.env.LICENSE_KEY,
          clock,
        })
      : new EnvLicenseVerifier();
  const agencyId = process.env.AGENCY_ID ?? "local";
  return {
    sql,
    db,
    clock,
    license,
    agencyId,
    hasher: new ArgonHasher() as Hasher,
    adminUsers: new DrizzleAdminUserRepository(db),
    agencyProfile: new DrizzleAgencyProfileRepository(db),
    invitations: new DrizzleInvitationRepository(db),
    guestResponses: new DrizzleGuestResponseRepository(db),
    summary: new DrizzleSummaryStore(db),
    views: new DrizzleViewStore(db),
    sitePages: new DrizzleSitePageRepository(db),
    contactLeads: new DrizzleContactLeadsRepository(db),
    mediaStore: new SharpMediaStorage(resolveMediaRoot(), agencyId),
    limiter: new InMemoryRateLimiter(clock),
    guestSecret: process.env.TOKEN_SECRET ?? "",
  };
}

export type Container = ReturnType<typeof build>;

let singleton: Container | null = null;

export function getContainer(): Container {
  if (!singleton) {
    singleton = build();
  }
  return singleton;
}
