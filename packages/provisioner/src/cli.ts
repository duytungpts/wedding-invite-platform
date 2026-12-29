#!/usr/bin/env tsx
import { archiveTenant, provisionTenant, restoreTenant } from "./orchestrator";
import type { ArchiveStore, ProvisionDeps } from "./ports";
import { CloudflareDnsProvider } from "./adapters/cloudflare-dns";
import { WorkerLicenseIssuer } from "./adapters/worker-license";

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

  // Khi chạy --live, tự động nối các HTTP adapter thật nếu có env tương ứng
  if (flags.live) {
    if (process.env.CLOUDFLARE_API_TOKEN && process.env.CLOUDFLARE_ZONE_ID && process.env.VPS_IP) {
      deps.dns = new CloudflareDnsProvider({
        apiToken: process.env.CLOUDFLARE_API_TOKEN,
        zoneId: process.env.CLOUDFLARE_ZONE_ID,
        vpsIp: process.env.VPS_IP,
      });
    }
    if (process.env.LICENSE_WORKER_URL && process.env.LICENSE_ADMIN_TOKEN) {
      deps.license = new WorkerLicenseIssuer({
        workerUrl: process.env.LICENSE_WORKER_URL,
        adminApiToken: process.env.LICENSE_ADMIN_TOKEN,
      });
    }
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
        plan: flags.plan === "pro" ? "pro" : "standard",
        adminEmail: String(flags.email ?? `admin@${subdomain}.vn`),
        mediaQuotaGb: flags.plan === "pro" ? 40 : 15,
        enabledTemplates:
          flags.plan === "pro"
            ? [
                "classic",
                "modern",
                "korea",
                "vibrant",
                "vintage",
                "minimal",
                "floral",
                "coastal",
                "mountain",
                "contemporary",
                "royal",
                "vietnam",
              ]
            : ["classic", "modern", "korea", "floral", "vietnam"],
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

  console.log(`Usage:
  pnpm --filter @wedding/provisioner cli provision --agency <id> --subdomain <sub> --email <email> [--plan standard|pro]
  pnpm --filter @wedding/provisioner cli archive --agency <id> --license <key>
  pnpm --filter @wedding/provisioner cli restore --agency <id> --archive <key> --license <key>`);
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
