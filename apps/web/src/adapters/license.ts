import { templateIds, type Clock, type Entitlements, type LicenseStatus, type LicenseVerifier } from "@wedding/core";

/** Chạy không có dịch vụ trung tâm, ví dụ trên máy lập trình: mở mọi mẫu, trạng thái lấy từ LICENSE_STATUS. */
export class EnvLicenseVerifier implements LicenseVerifier {
  async status(): Promise<LicenseStatus> {
    const raw = process.env.LICENSE_STATUS;
    return raw === "grace" || raw === "lapsed" ? raw : "active";
  }

  async entitlements(): Promise<Entitlements> {
    return { status: await this.status(), plan: null, expiresAt: null, quotaBytes: null, templates: templateIds(), owned: {} };
  }
}

export const REFRESH_MS = 5 * 60 * 1000;
export const OFFLINE_GRACE_MS = 30 * 24 * 60 * 60 * 1000;

export interface EntitlementSnapshot {
  status: LicenseStatus;
  expiresAt: Date | null;
  verifiedAt: Date;
  plan: string | null;
  quotaGb: number | null;
  templates: string[];
  owned: Entitlements["owned"];
}

export interface EntitlementSnapshotStore {
  get(): Promise<EntitlementSnapshot | null>;
  save(snapshot: EntitlementSnapshot): Promise<void>;
}

const NOTHING = { expiresAt: null, plan: null, quotaGb: null, templates: [], owned: {} };

/**
 * Hỏi dịch vụ trung tâm mỗi 5 phút và lưu kết quả vào CSDL.
 * Mất kết nối thì dùng bản đã lưu tối đa 30 ngày, kể cả sau khi khởi động lại.
 * Lỗi kết nối không bao giờ làm mất danh sách mẫu.
 */
export class CentralEntitlements implements LicenseVerifier {
  private cached: { value: Entitlements; until: number } | null = null;
  private asking: Promise<Entitlements> | null = null;

  constructor(
    private readonly opts: {
      url: string;
      licenseKey: string;
      clock: Clock;
      snapshots: EntitlementSnapshotStore;
      usedBytes: () => Promise<number>;
      refreshMs?: number;
      fetchImpl?: typeof fetch;
    },
  ) {}

  async status(): Promise<LicenseStatus> {
    return (await this.entitlements()).status;
  }

  async entitlements(): Promise<Entitlements> {
    const now = this.opts.clock.now();
    if (!this.cached || now.getTime() >= this.cached.until) {
      this.asking ??= this.refresh(now).finally(() => (this.asking = null));
      await this.asking;
    }
    const { value } = this.cached!;
    return value.expiresAt && value.expiresAt <= now ? { ...value, status: "lapsed" } : value;
  }

  /** Lần đọc sau sẽ hỏi lại ngay, dùng khi vừa có thêm mẫu. Chờ lượt hỏi đang chạy xong vì nó có thể mang kết quả cũ. */
  async forget(): Promise<void> {
    await this.asking?.catch(() => null);
    this.cached = null;
  }

  private async refresh(now: Date): Promise<Entitlements> {
    const [fresh, saved] = await Promise.all([this.ask(now), this.opts.snapshots.get()]);
    let current: EntitlementSnapshot;
    if (fresh === "unknown-key") current = { ...NOTHING, ...saved, status: "lapsed", verifiedAt: now };
    else if (fresh) current = fresh;
    else {
      const usable = saved !== null && saved.status !== "lapsed" && now.getTime() - saved.verifiedAt.getTime() <= OFFLINE_GRACE_MS;
      current = { ...NOTHING, verifiedAt: now, ...saved, status: usable ? "grace" : "lapsed" };
    }
    if (fresh) await this.opts.snapshots.save(current);
    const { status, plan, expiresAt, quotaGb, templates, owned } = current;
    const value: Entitlements = { status, plan, expiresAt, quotaBytes: quotaGb === null ? null : quotaGb * 1024 ** 3, templates, owned };
    this.cached = { value, until: now.getTime() + (this.opts.refreshMs ?? REFRESH_MS) };
    return value;
  }

  /** Trả null khi không hỏi được. Mã của site nằm trong header để không lọt vào nhật ký truy cập. */
  private async ask(now: Date): Promise<EntitlementSnapshot | "unknown-key" | null> {
    try {
      const res = await (this.opts.fetchImpl ?? fetch)(`${this.opts.url.replace(/\/+$/, "")}/v1/entitlements`, {
        headers: { authorization: `Bearer ${this.opts.licenseKey}`, "x-used-bytes": String(await this.opts.usedBytes()) },
        signal: AbortSignal.timeout(4000),
      });
      if (res.status === 404) return "unknown-key";
      if (!res.ok) return null;
      const data = (await res.json()) as { status: string; plan: string; expiresAt: string; quotaGb: number; templates: { id: string; source: string }[] };
      const expiresAt = new Date(data.expiresAt);
      if (Number.isNaN(expiresAt.getTime()) || typeof data.quotaGb !== "number") return null;
      return {
        status: data.status === "active" ? "active" : "lapsed",
        plan: data.plan,
        expiresAt,
        quotaGb: data.quotaGb,
        templates: data.templates.map((t) => t.id),
        owned: Object.fromEntries(data.templates.flatMap(({ id, source }) => (source === "bought" || source === "gift" ? [[id, source]] : []))),
        verifiedAt: now,
      };
    } catch {
      return null;
    }
  }
}
