export interface TenantSpec {
  agencyId: string;
  agencyName: string;
  subdomain: string;
  platformDomain: string;
  plan: "basic" | "pro" | "ultra";
  adminEmail: string;
  mediaQuotaGb: number;
  enabledTemplates: string[];
}

export interface TenantSecrets {
  postgresPassword: string;
  tokenSecret: string;
  sessionSecret: string;
  licenseKey: string;
}

export interface ProvisionStepResult {
  step:
    | "db:create"
    | "app:deploy"
    | "dns:ssl"
    | "seed:content"
    | "license:issue"
    | "invite:admin"
    | "monitor:enroll";
  detail: string;
  durationMs: number;
}

export interface ProvisionReport {
  agencyId: string;
  domain: string;
  licenseKey: string;
  steps: ProvisionStepResult[];
  totalDurationMs: number;
}

export interface DbProvisioner {
  createDatabase(input: { agencyId: string; password: string }): Promise<string>;
}

export interface AppDeployer {
  deployContainer(input: {
    agencyId: string;
    domain: string;
    env: Record<string, string>;
  }): Promise<string>;
  stopContainer(agencyId: string): Promise<void>;
  startContainer(agencyId: string): Promise<void>;
}

export interface DnsProvider {
  createSubdomainRecord(input: { subdomain: string; platformDomain: string }): Promise<string>;
}

export interface ContentSeeder {
  seedInitialContent(input: {
    agencyId: string;
    agencyName: string;
    domain: string;
    enabledTemplates: string[];
  }): Promise<string>;
}

export interface LicenseIssuer {
  issueLicense(input: {
    key: string;
    agencyId: string;
    plan: string;
    expiresAt: string;
  }): Promise<void>;
  setLicenseStatus(input: { key: string; status: "active" | "archived" }): Promise<void>;
}

export interface AdminInviter {
  sendSetupInvite(input: { email: string; domain: string; agencyName: string }): Promise<string>;
}

export interface MonitorEnroller {
  enrollHealthcheck(input: { agencyId: string; url: string }): Promise<string>;
}

export interface ArchiveStore {
  createArchive(input: { agencyId: string; timestampIso: string }): Promise<{ archiveKey: string }>;
  restoreArchive(input: { agencyId: string; archiveKey: string }): Promise<void>;
}

export interface ProvisionDeps {
  db: DbProvisioner;
  deployer: AppDeployer;
  dns: DnsProvider;
  seeder: ContentSeeder;
  license: LicenseIssuer;
  inviter: AdminInviter;
  monitor: MonitorEnroller;
  now?: () => Date;
}
