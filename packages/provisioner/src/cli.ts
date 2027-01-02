#!/usr/bin/env tsx
import { templateIds } from "@wedding/core";
import { archiveTenant, provisionTenant, restoreTenant } from "./orchestrator";
import { deployWave, rollbackWave, type WaveName } from "./deploy-waves";
import type { ArchiveStore, ProvisionDeps } from "./ports";

function parseArgs(argv: string[]): { command: string; flags: Record<string, string | boolean> } {
  const [command = "help", ...rest] = argv;
  const flags: Record<string, string | boolean> = {};
  for (let i = 0; i < rest.length; i++) {
    const arg = rest[i]!;
    if (arg.startsWith("--")) {
      const key = arg.slice(2);
      const next = rest[i + 1];
      if (!next || next.startsWith("--")) {
        flags[key] = true;
      } else {
        flags[key] = next;
        i++;
      }
    }
  }
  return { command, flags };
}

function makeDryRunDeps(): ProvisionDeps & { archive: ArchiveStore } {
  return {
    db: { async createDatabase({ agencyId }) { return `[dry-run] created postgres db for ${agencyId}`; } },
    deployer: {
      async deployContainer({ agencyId, domain }) { return `[dry-run] docker compose up ${agencyId} (${domain})`; },
      async stopContainer(agencyId) { console.log(`[dry-run] docker compose stop ${agencyId}`); },
      async startContainer(agencyId) { console.log(`[dry-run] docker compose start ${agencyId}`); },
    },
    dns: {
      async createSubdomainRecord({ subdomain, platformDomain }) {
        return `[dry-run] CF DNS A/CNAME ${subdomain}.${platformDomain}`;
      },
    },
    seeder: {
      async seedInitialContent({ agencyId, enabledTemplates }) {
        return `[dry-run] seeded ${agencyId} with ${enabledTemplates.length} templates`;
      },
    },
    license: {
      async issueLicense({ key, agencyId, plan }) {
        console.log(`[dry-run] issue license ${key} (${agencyId}/${plan})`);
      },
      async setLicenseStatus({ key, status }) {
        console.log(`[dry-run] set license ${key} -> ${status}`);
      },
    },
    inviter: {
      async sendSetupInvite({ email, domain }) {
        return `[dry-run] sent invite to ${email} for https://${domain}/admin`;
      },
    },
    monitor: {
      async enrollHealthcheck({ url }) {
        return `[dry-run] enrolled Kuma monitor for ${url}`;
      },
    },
    archive: {
      async createArchive({ agencyId, timestampIso }) {
        return { archiveKey: `r2://wedding-backups/${agencyId}/${timestampIso}.tar.gz` };
      },
      async restoreArchive({ agencyId, archiveKey }) {
        console.log(`[dry-run] restored ${agencyId} from ${archiveKey}`);
      },
    },
  };
}

async function main() {
  const { command, flags } = parseArgs(process.argv.slice(2));
  const deps = makeDryRunDeps();

  // Bản này chỉ in ra các bước. Trước đây --live vẫn báo xong dù chưa tạo gì.
  if (flags.live) {
    throw new Error("Chưa có chế độ --live. Tạo và cập nhật site thật bằng infra/scripts/site.sh");
  }

  if (command === "provision") {
    const agencyId = String(flags.agency ?? "demo-studio");
    const subdomain = String(flags.subdomain ?? agencyId);
    const report = await provisionTenant(
      {
        agencyId,
        agencyName: String(flags.name ?? agencyId),
        subdomain,
        platformDomain: String(flags.domain ?? "thiepcuoi.vn"),
        plan: flags.plan === "pro" || flags.plan === "ultra" ? flags.plan : "basic",
        adminEmail: String(flags.email ?? `admin@${subdomain}.vn`),
        mediaQuotaGb: 15,
        enabledTemplates: templateIds(),
      },
      deps,
    );
    console.log(JSON.stringify(report, null, 2));
    return;
  }

  if (command === "archive") {
    const agencyId = String(flags.agency ?? "");
    const licenseKey = String(flags.license ?? "lic_dry_run");
    if (!agencyId) throw new Error("Thiếu --agency");
    const res = await archiveTenant({ agencyId, licenseKey }, deps);
    console.log(JSON.stringify(res, null, 2));
    return;
  }

  if (command === "restore") {
    const agencyId = String(flags.agency ?? "");
    const archiveKey = String(flags.archive ?? "");
    const licenseKey = String(flags.license ?? "lic_dry_run");
    if (!agencyId || !archiveKey) throw new Error("Thiếu --agency hoặc --archive");
    await restoreTenant({ agencyId, licenseKey, archiveKey }, deps);
    console.log(`Restored ${agencyId} from ${archiveKey}`);
    return;
  }

  if (command === "deploy") {
    const waveRaw = String(flags.wave ?? "canary");
    const wave: WaveName = waveRaw === "20" || waveRaw === "100" ? waveRaw : "canary";
    const targetTag = String(flags.tag ?? "latest");
    const sampleFleet = [
      { agencyId: "demo-canary", domain: "canary.thiepcuoi.vn", currentTag: "v1.0.0", isCanary: true },
      { agencyId: "studio-a", domain: "studio-a.thiepcuoi.vn", currentTag: "v1.0.0" },
      { agencyId: "studio-b", domain: "studio-b.thiepcuoi.vn", currentTag: "v1.0.0" },
    ];
    const report = await deployWave(
      { tenants: sampleFleet, wave, targetTag },
      {
        deployer: {
          async updateImage({ agencyId, imageTag }) {
            console.log(`[dry-run] redeploy ${agencyId} -> ${imageTag}`);
          },
        },
        health: {
          async check(url) {
            console.log(`[dry-run] GET ${url} -> 200 OK`);
            return { ok: true, status: 200 };
          },
        },
      },
    );
    console.log(JSON.stringify(report, null, 2));
    return;
  }

  if (command === "rollback") {
    const previousTag = String(flags.tag ?? "");
    const agencies = String(flags.agencies ?? "demo-canary")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (!previousTag) throw new Error("Thiếu --tag");
    const outcomes = await rollbackWave(
      {
        tenants: agencies.map((a) => ({ agencyId: a, domain: `${a}.thiepcuoi.vn`, currentTag: "failed" })),
        previousTag,
      },
      {
        deployer: {
          async updateImage({ agencyId, imageTag }) {
            console.log(`[dry-run] rollback ${agencyId} -> ${imageTag}`);
          },
        },
        health: {
          async check() {
            return { ok: true, status: 200 };
          },
        },
      },
    );
    console.log(JSON.stringify(outcomes, null, 2));
    return;
  }

  console.log(`Usage:
  pnpm --filter @wedding/provisioner cli provision --agency <id> --subdomain <sub> --email <email> [--plan standard|pro]
  pnpm --filter @wedding/provisioner cli archive --agency <id> --license <key>
  pnpm --filter @wedding/provisioner cli restore --agency <id> --archive <key> --license <key>
  pnpm --filter @wedding/provisioner cli deploy --wave canary|20|100 --tag <image-tag>
  pnpm --filter @wedding/provisioner cli rollback --tag <prev-tag> --agencies <a,b>`);
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
