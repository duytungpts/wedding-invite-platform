import type { LicenseStatus, LicenseVerifier } from "@wedding/core";

// M1 dev: đọc trạng thái license từ env. M2 thay bằng WorkerLicenseVerifier (phone-home).
export class EnvLicenseVerifier implements LicenseVerifier {
  constructor(private readonly read: () => string | undefined = () => process.env.LICENSE_STATUS) {}

  async status(): Promise<LicenseStatus> {
    const raw = (this.read() ?? "active") as LicenseStatus;
    return raw === "grace" || raw === "lapsed" ? raw : "active";
  }
}
