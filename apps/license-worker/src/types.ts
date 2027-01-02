// Dữ liệu trao đổi giữa dịch vụ trung tâm, site chính và site đại lý.

export const PLANS = ["basic", "pro", "ultra"] as const;
export type Plan = (typeof PLANS)[number];
export const PLAN_NAMES: Record<Plan, string> = { basic: "Basic", pro: "Pro", ultra: "Ultra" };
export const QUOTA_GB: Record<Plan, number> = { basic: 5, pro: 15, ultra: 40 };
/** Số mẫu bán lẻ đại lý được tự chọn miễn phí trong một năm sử dụng. */
export const GIFTS_PER_YEAR: Record<Plan, number> = { basic: 0, pro: 2, ultra: 6 };

/** retail: không thuộc gói nào, chỉ đại lý đã mua hoặc được tặng mới dùng được. */
export type Right = Plan | "retail";
export type TemplateState = "draft" | "on_sale" | "stopped";

export interface Template {
  id: string;
  name: string;
  required: Right;
  state: TemplateState;
  /** Giá bán lẻ bằng đồng. null khi mẫu nằm trong gói. */
  price: number | null;
  /** Mã các bộ sưu tập, chỉ để trưng bày. */
  collections: number[];
}

export interface Collection {
  id: number;
  name: string;
}

export interface PurchaseRequest {
  id: number;
  /** Nội dung chuyển khoản. */
  code: string;
  agencyId: string;
  agencyName: string;
  templateId: string;
  templateName: string;
  /** Giá lúc gửi yêu cầu. */
  price: number;
  state: "pending" | "approved" | "rejected" | "cancelled";
  reason: string | null;
  createdAt: string;
}

export interface PaymentAccount {
  bank: string;
  number: string;
  holder: string;
}

/** Mẫu ngoài gói của một đại lý. */
export interface AgencyOwned {
  giftsLeft: number;
  giftsPerYear: number;
  owned: { templateId: string; templateName: string; source: "bought" | "gift" | "given"; price: number | null; grantedOn: string }[];
}

/** Kho mẫu mà một đại lý nhìn thấy: mẫu đang bán chưa có quyền, và mẫu đang chờ duyệt. */
export interface StoreReply {
  collections: string[];
  giftsLeft: number;
  giftsPerYear: number;
  account: PaymentAccount | null;
  items: {
    id: string;
    name: string;
    required: Right;
    price: number | null;
    collections: string[];
    order: { id: number; code: string; price: number } | null;
    /** Lý do khi yêu cầu gần nhất bị từ chối. */
    rejected: string | null;
  }[];
}

export interface Agency {
  id: string;
  licenseKey: string;
  name: string;
  domain: string;
  email: string;
  plan: Plan;
  nextPlan: Plan | null;
  /** YYYY-MM-DD, ngày cuối còn dùng được theo giờ Việt Nam. */
  expiresOn: string;
  blocked: boolean;
  ready: boolean;
  usedBytes: number;
  /** Lần gần nhất site đại lý lấy quyền dùng. */
  lastSeenAt: string | null;
}

export interface EntitlementsReply {
  status: "active" | "lapsed";
  plan: Plan;
  expiresAt: string;
  quotaGb: number;
  templates: { id: string; source: "plan" | "bought" | "gift" }[];
}
