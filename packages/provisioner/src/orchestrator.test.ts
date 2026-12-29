import { describe, expect, it } from "vitest";
import { archiveTenant, provisionTenant, restoreTenant } from "./orchestrator";
import type { ArchiveStore, ProvisionDeps, TenantSpec } from "./ports";

function makeRecorderDeps() {
  const log: string[] = [];
  const deps: ProvisionDeps & { archive: ArchiveStore } = {
    db: {
      async createDatabase({ agencyId }) {
        log.push(`db:create:${agencyId}`);
        return `db-${agencyId}`;
      },
    },
    deployer: {
      async deployContainer({ agencyId, domain }) {
        log.push(`app:deploy:${agencyId}:${domain}`);
        return `container-${agencyId}`;
      },
      async stopContainer(agencyId) {
        log.push(`app:stop:${agencyId}`);
      },
      async startContainer(agencyId) {
        log.push(`app:start:${agencyId}`);
      },
    },
    dns: {
      async createSubdomainRecord({ subdomain, platformDomain }) {
        log.push(`dns:ssl:${subdomain}.${platformDomain}`);
        return `${subdomain}.${platformDomain}`;
      },
    },
    seeder: {
      async seedInitialContent({ agencyId, enabledTemplates }) {
        log.push(`seed:content:${agencyId}:${enabledTemplates.length}`);
        return "seeded";
      },
    },
    license: {
      async issueLicense({ agencyId, plan }) {
        log.push(`license:issue:${agencyId}:${plan}`);
      },
      async setLicenseStatus({ status }) {
        log.push(`license:status:${status}`);
      },
    },
    inviter: {
      async sendSetupInvite({ email }) {
        log.push(`invite:admin:${email}`);
        return `invited:${email}`;
      },
    },
    monitor: {
      async enrollHealthcheck({ url }) {
        log.push(`monitor:enroll:${url}`);
        return `monitor:${url}`;
      },
    },
    archive: {
      async createArchive({ agencyId }) {
        const archiveKey = `archives/${agencyId}/2026-05-01.tar.gz`;
        log.push(`archive:create:${archiveKey}`);
        return { archiveKey };
      },
      async restoreArchive({ archiveKey }) {
        log.push(`archive:restore:${archiveKey}`);
      },
    },
    now: () => new Date("2026-05-01T00:00:00Z"),
  };
  return { deps, log };
}

const baseSpec: TenantSpec = {
  agencyId: "studio-hoa",
  agencyName: "Studio Hoa",
  subdomain: "studio-hoa",
  platformDomain: "thiepcuoi.vn",
  plan: "pro",
  adminEmail: "owner@studiohoa.vn",
  mediaQuotaGb: 40,
  enabledTemplates: ["classic", "modern", "korea", "royal", "vietnam"],
};

describe("Provisioner F1 (7 bước) & F5 (archive/restore)", () => {
  it("chạy đủ 7 bước F1 đúng thứ tự và trả báo cáo", async () => {
    const { deps, log } = makeRecorderDeps();
    const report = await provisionTenant(baseSpec, deps);

    expect(report.domain).toBe("studio-hoa.thiepcuoi.vn");
    expect(report.licenseKey).toMatch(/^lic_/);
    expect(report.steps.map((s) => s.step)).toEqual([
      "db:create",
      "app:deploy",
      "dns:ssl",
      "seed:content",
      "license:issue",
      "invite:admin",
      "monitor:enroll",
    ]);
    expect(log[0]).toBe("db:create:studio-hoa");
    expect(log[6]).toBe("monitor:enroll:https://studio-hoa.thiepcuoi.vn/api/health");
  });

  it("từ chối subdomain hoặc template không hợp lệ", async () => {
    const { deps } = makeRecorderDeps();
    await expect(provisionTenant({ ...baseSpec, subdomain: "Bad_Sub!" }, deps)).rejects.toThrow(
      /Subdomain/,
    );
    await expect(
      provisionTenant({ ...baseSpec, enabledTemplates: ["classic", "khong-ton-tai"] }, deps),
    ).rejects.toThrow(/Template/);
  });

  it("F5 archive → restore đúng thứ tự", async () => {
    const { deps, log } = makeRecorderDeps();
    const { archiveKey } = await archiveTenant(
      { agencyId: "studio-hoa", licenseKey: "lic_123" },
      deps,
    );
    expect(archiveKey).toContain("studio-hoa");
    await restoreTenant({ agencyId: "studio-hoa", licenseKey: "lic_123", archiveKey }, deps);

    expect(log).toEqual([
      `archive:create:${archiveKey}`,
      "app:stop:studio-hoa",
      "license:status:archived",
      `archive:restore:${archiveKey}`,
      "app:start:studio-hoa",
      "license:status:active",
    ]);
  });
});
