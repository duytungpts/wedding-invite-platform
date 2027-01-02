import { parseLocalDateTime } from "../shared/time";

// Ngày cưới trên thiệp: thứ, lịch tháng, âm lịch Việt Nam (thuật toán Hồ Ngọc Đức, múi giờ +7).

export interface DayView {
  iso: string;
  year: number;
  month: number;
  day: number;
  weekday: string;
  /** Số ô trống trước ngày 1, tuần bắt đầu từ thứ Hai. */
  offset: number;
  monthLength: number;
  lunar: string;
}

const WEEKDAYS = ["Chủ nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];
const CAN = ["Giáp", "Ất", "Bính", "Đinh", "Mậu", "Kỷ", "Canh", "Tân", "Nhâm", "Quý"];
const CHI = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"];
const TZ = 7;
const RAD = Math.PI / 180;

function julianDay(d: number, m: number, y: number): number {
  const a = Math.floor((14 - m) / 12), Y = y + 4800 - a, M = m + 12 * a - 3;
  return d + Math.floor((153 * M + 2) / 5) + 365 * Y + Math.floor(Y / 4) - Math.floor(Y / 100) + Math.floor(Y / 400) - 32045;
}

function newMoon(k: number): number {
  const T = k / 1236.85, T2 = T * T, T3 = T2 * T;
  const mean = 2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3 + 0.00033 * Math.sin((166.56 + 132.87 * T - 0.009173 * T2) * RAD);
  const M = 359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3;
  const P = 306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3;
  const F = 21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3;
  const s = (x: number) => Math.sin(x * RAD);
  const C =
    (0.1734 - 0.000393 * T) * s(M) + 0.0021 * s(2 * M) - 0.4068 * s(P) + 0.0161 * s(2 * P) - 0.0004 * s(3 * P) +
    0.0104 * s(2 * F) - 0.0051 * s(M + P) - 0.0074 * s(M - P) + 0.0004 * s(2 * F + M) - 0.0004 * s(2 * F - M) -
    0.0006 * s(2 * F + P) + 0.001 * s(2 * F - P) + 0.0005 * s(2 * P + M);
  const deltaT =
    T < -11
      ? 0.001 + 0.000839 * T + 0.0002261 * T2 - 0.00000845 * T3 - 0.000000081 * T * T3
      : -0.000278 + 0.000265 * T + 0.000262 * T2;
  return Math.floor(mean + C - deltaT + 0.5 + TZ / 24);
}

/** Cung hoàng đạo của mặt trời, 0–11. */
function sunSector(jd: number): number {
  const T = (jd - 2451545.5 - TZ / 24) / 36525;
  const M = 357.5291 + 35999.0503 * T - 0.0001559 * T * T - 0.00000048 * T ** 3;
  const L =
    280.46645 + 36000.76983 * T + 0.0003032 * T * T +
    (1.9146 - 0.004817 * T - 0.000014 * T * T) * Math.sin(RAD * M) +
    (0.019993 - 0.000101 * T) * Math.sin(2 * RAD * M) +
    0.00029 * Math.sin(3 * RAD * M);
  return Math.floor((((L % 360) + 360) % 360) / 30);
}

function month11(y: number): number {
  const k = Math.floor((julianDay(31, 12, y) - 2415021) / 29.530588853);
  const n = newMoon(k);
  return sunSector(n) >= 9 ? newMoon(k - 1) : n;
}

function leapOffset(a11: number): number {
  const k = Math.floor(0.5 + (a11 - 2415021.076998695) / 29.530588853);
  let i = 1, sector = sunSector(newMoon(k + 1)), last: number;
  do {
    last = sector;
    i++;
    sector = sunSector(newMoon(k + i));
  } while (sector !== last && i < 14);
  return i - 1;
}

function lunarText(d: number, m: number, y: number): string {
  const jd = julianDay(d, m, y);
  const k = Math.floor((jd - 2415021.076998695) / 29.530588853);
  let start = newMoon(k + 1);
  if (start > jd) start = newMoon(k);
  let a = month11(y), b = a, lunarYear: number;
  if (a >= start) {
    lunarYear = y;
    a = month11(y - 1);
  } else {
    lunarYear = y + 1;
    b = month11(y + 1);
  }
  const diff = Math.floor((start - a) / 29);
  let lunarMonth = diff + 11, leap = false;
  if (b - a > 365) {
    const off = leapOffset(a);
    if (diff >= off) {
      lunarMonth = diff + 10;
      leap = diff === off;
    }
  }
  if (lunarMonth > 12) lunarMonth -= 12;
  if (lunarMonth >= 11 && diff < 4) lunarYear--;
  return `Nhằm ngày ${jd - start + 1} tháng ${lunarMonth}${leap ? " nhuận" : ""} năm ${CAN[(lunarYear + 6) % 10]} ${CHI[(lunarYear + 8) % 12]}`;
}

export function describeDay(iso: string): DayView {
  const [year, month, day] = iso.split("-").map(Number) as [number, number, number];
  return {
    iso, year, month, day,
    weekday: WEEKDAYS[new Date(Date.UTC(year, month - 1, day)).getUTCDay()]!,
    offset: (new Date(Date.UTC(year, month - 1, 1)).getUTCDay() + 6) % 7,
    monthLength: new Date(Date.UTC(year, month, 0)).getUTCDate(),
    lunar: lunarText(day, month, year),
  };
}

export function timeText(time: string): string {
  if (!time) return "";
  const [h, m] = time.split(":").map(Number) as [number, number];
  const part = h < 11 ? "sáng" : h < 13 ? "trưa" : h < 18 ? "chiều" : "tối";
  return `${h > 12 ? h - 12 : h || 12} giờ${m ? ` ${m}` : ""} ${part}`;
}

export function eventInstant(e: { date: string; time: string }): Date | null {
  return e.date && e.time ? parseLocalDateTime(`${e.date}T${e.time}`) : null;
}

/** Số ngày còn lại theo lịch Việt Nam. Âm khi đã qua. */
export function daysUntil(iso: string, now: Date): number {
  const today = new Date(now.getTime() + TZ * 3_600_000).toISOString().slice(0, 10);
  return Math.round((Date.parse(iso) - Date.parse(today)) / 86_400_000);
}
