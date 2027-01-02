export type LicenseStatus = "active" | "grace" | "lapsed";

/** Quyền dùng của site, lấy từ dịch vụ trung tâm. */
export interface Entitlements {
  status: LicenseStatus;
  /** null khi chạy không có dịch vụ trung tâm, ví dụ trên máy lập trình. */
  plan: string | null;
  expiresAt: Date | null;
  quotaBytes: number | null;
  /** Mẫu được dùng, theo thứ tự hiển thị. */
  templates: string[];
  /** Mẫu ngoài gói: đã mua hoặc được tặng. Mẫu không có ở đây là theo gói. */
  owned: Record<string, "bought" | "gift">;
}

export interface LicenseVerifier {
  status(): Promise<LicenseStatus>;
  entitlements(): Promise<Entitlements>;
}
