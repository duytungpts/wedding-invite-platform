import { parseLocalDateTime, toDateTimeInputValue } from "../shared/time";

// Tháng viết dạng "2027-01", tính theo giờ Việt Nam (BR27).

export const monthOf = (at: Date): string => toDateTimeInputValue(at).slice(0, 7);

function shift(month: string, by: number): string {
  const [y, m] = month.split("-").map(Number);
  return new Date(Date.UTC(y!, m! - 1 + by, 1)).toISOString().slice(0, 7);
}

/** Từ `from` đến trước `to`. */
export function monthRange(month: string): { from: Date; to: Date; firstDay: string; nextFirstDay: string } {
  const firstDay = `${month}-01`;
  const nextFirstDay = `${shift(month, 1)}-01`;
  return { from: parseLocalDateTime(`${firstDay}T00:00`), to: parseLocalDateTime(`${nextFirstDay}T00:00`), firstDay, nextFirstDay };
}

export const recentMonths = (now: Date): string[] => Array.from({ length: 12 }, (_, i) => shift(monthOf(now), -i));

/** Tháng lấy từ đường dẫn. Không có trong 12 tháng gần nhất thì dùng tháng này. */
export const pickMonth = (raw: unknown, now: Date): string => recentMonths(now).find((m) => m === raw) ?? monthOf(now);
