import type { Clock, LicenseStatus, LicenseVerifier } from "@wedding/core";

// M1 dev: đọc trạng thái license từ env.
export class EnvLicenseVerifier implements LicenseVerifier {
  constructor(private readonly read: () => string | undefined = () => process.env.LICENSE_STATUS) {}

  async status(): Promise<LicenseStatus> {
    const raw = (this.read() ?? "active") as LicenseStatus;
    return raw === "grace" || raw === "lapsed" ? raw : "active";
  }
}

export const LICENSE_CACHE_TTL_MS = 24 * 60 * 60 * 1000;
export const LICENSE_OFFLINE_GRACE_MS = 30 * 24 * 60 * 60 * 1000;

interface WorkerVerifyResponse {
  status?: string;
}

/**
 * M2b production: gọi Cloudflare License Worker + cache 24h.
 * Khi Worker offline: nếu đã từng active/grace trong vòng 30 ngày gần nhất → trả `grace`,
 * quá 30 ngày hoặc chưa từng verify → trả `lapsed`.
 */
export class WorkerLicenseVerifier implements LicenseVerifier {
  private cachedStatus: LicenseStatus | null = null;
  private cachedAtMs = 0;
  private lastVerifiedOkMs: number | null = null;

  constructor(
    private readonly opts: {
      workerUrl: string;
      licenseKey: string;
      clock: Clock;
      fetchImpl?: typeof fetch;
    },
  ) {}

  async status(): Promise<LicenseStatus> {
    const now = this.opts.clock.now().getTime();
    if (this.cachedStatus && now - this.cachedAtMs < LICENSE_CACHE_TTL_MS) {
      return this.cachedStatus;
    }

    const doFetch = this.opts.fetchImpl ?? fetch;
    const base = this.opts.workerUrl.replace(/\/+$/, "");
    const url = `${base}/v1/verify?key=${encodeURIComponent(this.opts.licenseKey)}`;

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5000);
      const res = await doFetch(url, { signal: controller.signal });
      clearTimeout(timeout);

      if (res.status === 404) {
        this.cachedStatus = "lapsed";
        this.cachedAtMs = now;
        return "lapsed";
      }
      if (!res.ok) {
        return this.handleOffline(now);
      }
      const data = (await res.json()) as WorkerVerifyResponse;
      const status: LicenseStatus =
        data.status === "active" || data.status === "grace" || data.status === "lapsed"
          ? data.status
          : "lapsed";
      this.cachedStatus = status;
      this.cachedAtMs = now;
      if (status === "active" || status === "grace") {
        this.lastVerifiedOkMs = now;
      }
      return status;
    } catch {
      return this.handleOffline(now);
    }
  }

  private handleOffline(now: number): LicenseStatus {
    if (
      this.lastVerifiedOkMs !== null &&
      now - this.lastVerifiedOkMs <= LICENSE_OFFLINE_GRACE_MS
    ) {
      this.cachedStatus = "grace";
      this.cachedAtMs = now;
      return "grace";
    }
    this.cachedStatus = "lapsed";
    this.cachedAtMs = now;
    return "lapsed";
  }
}
