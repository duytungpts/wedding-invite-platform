// Quy ước thời gian hiển thị của sản phẩm: giờ Việt Nam (UTC+7) cố định —
// đại lý nhập "15:00" nghĩa là 15:00 giờ VN, mọi nơi parse/format phải nhất quán.

export const DISPLAY_TZ_OFFSET = "+07:00";

/** Parse giá trị input datetime-local ("2026-05-18T08:00") thành instant đúng ý người nhập (giờ VN). */
export function parseLocalDateTime(value: string): Date {
  const hasZone = /(Z|[+-]\d{2}:\d{2})$/.test(value);
  const normalized = hasZone ? value : `${value}${DISPLAY_TZ_OFFSET}`;
  const parsed = new Date(normalized);
  if (Number.isNaN(parsed.getTime())) {
    throw new RangeError(`Thời gian không hợp lệ: "${value}"`);
  }
  return parsed;
}

/** Format instant thành giá trị input datetime-local theo giờ VN ("2026-05-18T08:00"). */
export function toDateTimeInputValue(date: Date): string {
  const shifted = new Date(date.getTime() + 7 * 60 * 60 * 1000);
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    `${shifted.getUTCFullYear()}-${pad(shifted.getUTCMonth() + 1)}-${pad(shifted.getUTCDate())}` +
    `T${pad(shifted.getUTCHours())}:${pad(shifted.getUTCMinutes())}`
  );
}
