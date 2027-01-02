import type { Plan, Right, Template } from "./types.ts";

const RANK: Record<Right, number> = { basic: 0, pro: 1, ultra: 2, retail: 3 };

/**
 * Mẫu theo gói, cộng mẫu đã mua hoặc được tặng.
 * Mẫu ngừng bán chỉ ẩn khỏi kho, đại lý có quyền vẫn dùng. Mẫu nháp thì chưa ai dùng được.
 */
export const usableTemplates = (plan: Plan, all: Template[], owned: ReadonlySet<string> = new Set()): Template[] =>
  all.filter((t) => t.state !== "draft" && (owned.has(t.id) || RANK[t.required] <= RANK[plan]));

/** Nâng quyền của mẫu đã bán sẽ lấy mất mẫu của đại lý đang dùng, nên chỉ mẫu nháp được nâng. */
export const canRaise = (t: Template, to: Right): boolean => t.state === "draft" || RANK[to] <= RANK[t.required];

export const isUpgrade = (from: Plan, to: Plan): boolean => RANK[to] > RANK[from];

const VN_OFFSET_MS = 7 * 60 * 60 * 1000;

/** Ngày hôm nay theo giờ Việt Nam, YYYY-MM-DD. */
export const today = (now: Date): string => new Date(now.getTime() + VN_OFFSET_MS).toISOString().slice(0, 10);

/** Thời điểm hết ngày theo giờ Việt Nam. */
export const endOfDay = (day: string): Date => new Date(Date.parse(`${day}T24:00:00Z`) - VN_OFFSET_MS);

export function addMonths(day: string, months: number): string {
  const [y, m, d] = day.split("-").map(Number) as [number, number, number];
  const last = new Date(Date.UTC(y, m - 1 + months + 1, 0)).getUTCDate();
  return new Date(Date.UTC(y, m - 1 + months, Math.min(d, last))).toISOString().slice(0, 10);
}

/**
 * Ngày đầu của năm sử dụng hiện tại, để đếm lượt tặng.
 * Hạn dùng là ngày cuối còn dùng được, nên các năm sau bắt đầu từ ngày kế tiếp ngày hết năm trước.
 */
export function giftYearStart(termFrom: string, expiresOn: string, day: string): string {
  let n = 0;
  while (addMonths(expiresOn, n) >= day) n -= 12;
  const lastYearEnd = addMonths(expiresOn, n);
  return lastYearEnd <= termFrom ? termFrom : new Date(Date.parse(lastYearEnd) + 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
}
