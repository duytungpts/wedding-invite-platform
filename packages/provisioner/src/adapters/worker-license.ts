import type { LicenseIssuer } from "../ports";

/**
 * Adapter thật gọi Cloudflare License Worker (`POST /v1/licenses`) để phát hành hoặc đổi trạng thái license.
 */
export class WorkerLicenseIssuer implements LicenseIssuer {
  constructor(
    private readonly opts: {
      workerUrl: string;
      adminApiToken: string;
      fetchImpl?: typeof fetch;
    },
  ) {}

  async issueLicense(input: {
    key: string;
    agencyId: string;
    plan: string;
    expiresAt: string;
  }): Promise<void> {
    await this.postLicense({
      key: input.key,
      agencyId: input.agencyId,
      plan: input.plan,
      status: "active",
      expiresAt: input.expiresAt,
    });
  }

  async setLicenseStatus(input: {
    key: string;
    status: "active" | "archived";
    agencyId?: string;
    plan?: string;
  }): Promise<void> {
    await this.postLicense({
      key: input.key,
      agencyId: input.agencyId ?? "unknown",
      plan: input.plan ?? "standard",
      status: input.status,
      expiresAt: null,
    });
  }

  private async postLicense(payload: Record<string, unknown>): Promise<void> {
    const doFetch = this.opts.fetchImpl ?? fetch;
    const base = this.opts.workerUrl.replace(/\/+$/, "");
    const res = await doFetch(`${base}/v1/licenses`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.opts.adminApiToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new Error(`License Worker lỗi (${res.status}): ${text}`);
    }
  }
}
