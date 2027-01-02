import type { Agency } from "@wedding/license-worker/types";

export const viDate = (day: string): string => day.split("-").reverse().join("/");

export const money = (dong: number): string => `${dong.toLocaleString("vi-VN")}đ`;

/** Đọc giá người dùng gõ, ví dụ 400.000 hoặc 400000đ. Sai thì trả null để trung tâm báo. */
export const readMoney = (text: string): number | null => (/^(\d+|\d{1,3}([.,\s]\d{3})+)\s*đ?$/.test(text.trim()) ? Number(text.replace(/\D/g, "")) : null);

/** Ngày theo giờ Việt Nam của một thời điểm. */
export const viDay = (iso: string): string => viDate(new Date(Date.parse(iso) + VN_OFFSET_MS).toISOString().slice(0, 10));

const VN_OFFSET_MS = 7 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;
/** Site hỏi quyền mỗi 5 phút. Quá 15 phút không thấy thì coi như mất kết nối. */
const SILENT_MS = 15 * 60 * 1000;

export const daysLeft = (a: Agency, now: Date): number =>
  Math.round((Date.parse(a.expiresOn) - Date.parse(new Date(now.getTime() + VN_OFFSET_MS).toISOString().slice(0, 10))) / DAY_MS);

export type Attention = "none" | "expiry" | "action";

export function health(a: Agency, now: Date): { label: string; tone: "ok" | "w" | "x"; attention: Attention } {
  const left = daysLeft(a, now);
  if (left < 0) return { label: "Hết hạn", tone: "x", attention: "expiry" };
  if (a.blocked) return { label: "Đang khóa", tone: "x", attention: "action" };
  if (!a.ready) return { label: "Chưa bàn giao", tone: "w", attention: "action" };
  if (!a.lastSeenAt || now.getTime() - Date.parse(a.lastSeenAt) > SILENT_MS) return { label: "Mất kết nối", tone: "x", attention: "action" };
  if (left <= 30) return { label: `Còn ${left} ngày`, tone: "w", attention: "expiry" };
  return { label: "Hoạt động", tone: "ok", attention: "none" };
}

const GB = 1024 ** 3;
export const usedGb = (a: Agency): string => (a.usedBytes / GB).toLocaleString("vi-VN", { maximumFractionDigits: 1 });

const quote = (s: string) => `'${s.replaceAll("'", `'\\''`)}'`;

/** Lệnh chạy trên máy chủ để dựng site. Chứa mã riêng của đại lý. */
export const createCommand = (a: Agency, centralUrl: string, image = "TEN_ANH_DOCKER"): string =>
  [`WEB_IMAGE=${image}`, `LICENSE_WORKER_URL=${centralUrl}`, `LICENSE_KEY=${a.licenseKey}`, `infra/scripts/site.sh create ${a.id} ${a.domain} ${a.email} ${quote(a.name)}`].join(" \\\n  ");
