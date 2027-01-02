import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { InMemoryRateLimiter, type Clock, type Hasher, type LicenseVerifier } from "@wedding/core";
import * as schema from "./db/schema";
import { ArgonHasher } from "./adapters/hashers";
import { CentralEntitlements, EnvLicenseVerifier } from "./adapters/license";
import { DrizzleAdminUserRepository } from "./adapters/drizzle-admin-user-repository";
import { DrizzleAgencyProfileRepository } from "./adapters/drizzle-agency-profile-repository";
import { DrizzleGuestResponseRepository } from "./adapters/drizzle-guest-response-repository";
import { DrizzleGuestRepository } from "./adapters/drizzle-guest-repository";
import { DrizzleInvitationRepository } from "./adapters/drizzle-invitation-repository";
import { DrizzleLicenseSnapshotStore } from "./adapters/drizzle-license-snapshot-store";
import { DrizzleMediaIndex } from "./adapters/drizzle-media-index";
import { DrizzleSummaryStore } from "./adapters/drizzle-summary-store";
import { DrizzleViewStore } from "./adapters/drizzle-view-store";
import { DrizzleSitePageRepository } from "./adapters/drizzle-site-page-repository";
import { DrizzleContactLeadsRepository } from "./adapters/drizzle-contact-leads-repository";
import { DrizzleBoard } from "./adapters/drizzle-board";
import { DrizzleReportStore } from "./adapters/drizzle-report-store";
import { CentralTemplateStore } from "./adapters/template-store";
import { resolveMediaRoot, SharpMediaStorage } from "./adapters/sharp-media-storage";

// COMPOSITION ROOT — nơi duy nhất biết concrete class. Pages/routes chỉ gọi getContainer() + use cases.

function build() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("Thiếu DATABASE_URL (kiểm tra apps/web/.env.local)");
  }
  if (!process.env.TOKEN_SECRET) {
    throw new Error("Thiếu TOKEN_SECRET (dùng để băm địa chỉ IP)");
  }
  const sql = postgres(url, { prepare: false });
  const db = drizzle(sql, { schema });
  const clock: Clock = { now: () => new Date() };
  const agencyId = process.env.AGENCY_ID ?? "local";
  const mediaIndex = new DrizzleMediaIndex(db);
  const central = process.env.LICENSE_WORKER_URL && process.env.LICENSE_KEY ? { url: process.env.LICENSE_WORKER_URL, licenseKey: process.env.LICENSE_KEY } : null;
  const entitlements = central
    ? new CentralEntitlements({
        ...central,
        clock,
        snapshots: new DrizzleLicenseSnapshotStore(db, agencyId),
        usedBytes: () => mediaIndex.totalBytes(),
        // Chỉ để kiểm thử không phải chờ 5 phút
        ...(process.env.LICENSE_REFRESH_SECONDS ? { refreshMs: Number(process.env.LICENSE_REFRESH_SECONDS) * 1000 } : {}),
      })
    : null;
  const license: LicenseVerifier = entitlements ?? new EnvLicenseVerifier();
  return {
    sql,
    db,
    clock,
    license,
    /** Hỏi lại quyền dùng ngay ở lần đọc sau, không chờ 5 phút. */
    refreshRights: async () => entitlements?.forget(),
    /** null khi chạy không có dịch vụ trung tâm. */
    templateStore: central && new CentralTemplateStore(central),
    agencyId,
    hasher: new ArgonHasher() as Hasher,
    adminUsers: new DrizzleAdminUserRepository(db),
    agencyProfile: new DrizzleAgencyProfileRepository(db),
    invitations: new DrizzleInvitationRepository(db),
    guests: new DrizzleGuestRepository(db),
    guestResponses: new DrizzleGuestResponseRepository(db),
    summary: new DrizzleSummaryStore(db),
    views: new DrizzleViewStore(db),
    sitePages: new DrizzleSitePageRepository(db),
    contactLeads: new DrizzleContactLeadsRepository(db),
    reports: new DrizzleReportStore(db),
    board: new DrizzleBoard(db),
    mediaStore: new SharpMediaStorage(resolveMediaRoot(), mediaIndex),
    limiter: new InMemoryRateLimiter(clock),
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
