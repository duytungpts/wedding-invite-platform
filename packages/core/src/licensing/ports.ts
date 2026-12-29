export type LicenseStatus = "active" | "grace" | "lapsed";

export interface LicenseVerifier {
  status(): Promise<LicenseStatus>;
}
