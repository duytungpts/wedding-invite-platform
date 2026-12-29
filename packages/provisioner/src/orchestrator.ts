import crypto from "node:crypto";
import { templateIds } from "@wedding/core";
import type {
  AppDeployer,
  ArchiveStore,
  LicenseIssuer,
  ProvisionDeps,
  ProvisionReport,
  ProvisionStepResult,
  TenantSecrets,
  TenantSpec,
} from "./ports";

const SUBDOMAIN_RE = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;

export function generateTenantSecrets(): TenantSecrets {
  return {
    postgresPassword: crypto.randomBytes(18).toString("base64url"),
    tokenSecret: crypto.randomBytes(32).toString("hex"),
    sessionSecret: crypto.randomBytes(32).toString("hex"),
    licenseKey: `lic_${crypto.randomBytes(16).toString("hex")}`,
  };
}

export function validateTenantSpec(spec: TenantSpec): void {
  if (!SUBDOMAIN_RE.test(spec.subdomain)) {
    throw new Error(`Subdomain không hợp lệ: "${spec.subdomain}"`);
  }
  if (!spec.adminEmail.includes("@")) {
    throw new Error(`Email admin không hợp lệ: "${spec.adminEmail}"`);
  }
  const known = new Set(templateIds());
  for (const tpl of spec.enabledTemplates) {
    if (!known.has(tpl)) {
      throw new Error(`Template không tồn tại: "${tpl}"`);
    }
  }
}

async function runStep(
  step: ProvisionStepResult["step"],
  fn: () => Promise<string>,
): Promise<ProvisionStepResult> {
  const start = Date.now();
  const detail = await fn();
  return { step, detail, durationMs: Date.now() - start };
}

/**
 * Flow F1 (7 bước): db:create → app:deploy → dns:ssl → seed:content → license:issue → invite:admin → monitor:enroll
 */
export async function provisionTenant(
  spec: TenantSpec,
  deps: ProvisionDeps,
): Promise<ProvisionReport> {
  validateTenantSpec(spec);
  const started = Date.now();
  const now = deps.now ? deps.now() : new Date();
  const secrets = generateTenantSecrets();
  const domain = `${spec.subdomain}.${spec.platformDomain}`;
  const expiresAt = new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000).toISOString();

  const steps: ProvisionStepResult[] = [];

  steps.push(
    await runStep("db:create", () =>
      deps.db.createDatabase({ agencyId: spec.agencyId, password: secrets.postgresPassword }),
    ),
  );

  steps.push(
    await runStep("app:deploy", () =>
      deps.deployer.deployContainer({
        agencyId: spec.agencyId,
        domain,
        env: {
          AGENCY_ID: spec.agencyId,
          DOMAIN: domain,
          POSTGRES_PASSWORD: secrets.postgresPassword,
          TOKEN_SECRET: secrets.tokenSecret,
          SESSION_SECRET: secrets.sessionSecret,
          LICENSE_KEY: secrets.licenseKey,
          MEDIA_QUOTA_GB: String(spec.mediaQuotaGb),
        },
      }),
    ),
  );

  steps.push(
    await runStep("dns:ssl", () =>
      deps.dns.createSubdomainRecord({
        subdomain: spec.subdomain,
        platformDomain: spec.platformDomain,
      }),
    ),
  );

  steps.push(
    await runStep("seed:content", () =>
      deps.seeder.seedInitialContent({
        agencyId: spec.agencyId,
        agencyName: spec.agencyName,
        domain,
        enabledTemplates: spec.enabledTemplates,
      }),
    ),
  );

  steps.push(
    await runStep("license:issue", async () => {
      await deps.license.issueLicense({
        key: secrets.licenseKey,
        agencyId: spec.agencyId,
        plan: spec.plan,
        expiresAt,
      });
      return `Issued ${secrets.licenseKey} (expires ${expiresAt})`;
    }),
  );

  steps.push(
    await runStep("invite:admin", () =>
      deps.inviter.sendSetupInvite({
        email: spec.adminEmail,
        domain,
        agencyName: spec.agencyName,
      }),
    ),
  );

  steps.push(
    await runStep("monitor:enroll", () =>
      deps.monitor.enrollHealthcheck({
        agencyId: spec.agencyId,
        url: `https://${domain}/api/health`,
      }),
    ),
  );

  return {
    agencyId: spec.agencyId,
    domain,
    licenseKey: secrets.licenseKey,
    steps,
    totalDurationMs: Date.now() - started,
  };
}

/** Flow F5: Archive tenant quá hạn 30 ngày — dump DB + tar media → R2, dừng container, đánh dấu archived. */
export async function archiveTenant(
  input: { agencyId: string; licenseKey: string },
  deps: {
    archive: ArchiveStore;
    deployer: Pick<AppDeployer, "stopContainer">;
    license: Pick<LicenseIssuer, "setLicenseStatus">;
    now?: () => Date;
  },
): Promise<{ archiveKey: string }> {
  const timestampIso = (deps.now ? deps.now() : new Date()).toISOString();
  const { archiveKey } = await deps.archive.createArchive({
    agencyId: input.agencyId,
    timestampIso,
  });
  await deps.deployer.stopContainer(input.agencyId);
  await deps.license.setLicenseStatus({ key: input.licenseKey, status: "archived" });
  return { archiveKey };
}

/** Flow F5: Restore 1 lệnh từ archive — khôi phục DB + media, khởi động container, kích hoạt lại license. */
export async function restoreTenant(
  input: { agencyId: string; licenseKey: string; archiveKey: string },
  deps: {
    archive: ArchiveStore;
    deployer: Pick<AppDeployer, "startContainer">;
    license: Pick<LicenseIssuer, "setLicenseStatus">;
  },
): Promise<void> {
  await deps.archive.restoreArchive({ agencyId: input.agencyId, archiveKey: input.archiveKey });
  await deps.deployer.startContainer(input.agencyId);
  await deps.license.setLicenseStatus({ key: input.licenseKey, status: "active" });
}
