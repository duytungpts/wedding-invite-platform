// Đường của nét vẽ, trong khung rộng 390. Nối các mốc đo được trên trang: ảnh bìa, cặp nhẫn, ngày cưới, ngôi nhà.

export interface Marks {
  /** Đỉnh ảnh bìa. */
  cover: number;
  ring: number;
  /** Khoảng trống giữa các phần, nơi nét băng sang bên kia. */
  gaps: number[];
  /** Tâm ô ngày cưới trong lịch. */
  day: { x: number; y: number } | null;
  house: number;
}

// Nét mở đầu vẽ quanh ảnh bìa có đỉnh ở 326: vòng qua ảnh rồi thành một trái tim
const OPENING =
  "M-10 292 C60 332 150 262 230 288 S372 296 368 400 S374 640 344 700 C300 762 120 694 60 710 C8 726 16 650 44 654 C74 660 46 744 110 756 C150 762 172 790 195 810 C150 780 138 740 168 734 C184 731 194 746 195 756 C197 744 208 730 224 734 C252 742 238 780 195 810 C150 838 12 820 12 890";
const OPENING_COVER = 326;
const OPENING_END = 890;

export function drawLine({ cover, ring, gaps, day, house }: Marks): string {
  const shift = cover - OPENING_COVER;
  let path = OPENING.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x: string, y: string) => `${x} ${(Number(y) + shift).toFixed(1)}`);
  let x = 12;
  let y = OPENING_END + shift;

  const down = (to: number) => {
    if (to <= y) return;
    const sway = (x < 200 ? -1 : 1) * Math.min(5, (to - y) * 0.04);
    path += ` C${x - sway} ${y + (to - y) * 0.3} ${x + sway} ${y + (to - y) * 0.7} ${x} ${to}`;
    y = to;
  };
  const cross = (at: number) => {
    down(at);
    const from = y;
    const side = x < 200 ? (a: number) => a : (a: number) => 390 - a;
    path += ` C${side(12)} ${from + 48} ${side(104)} ${from + 62} ${side(196)} ${from + 36} S${side(378)} ${from + 4} ${side(378)} ${from + 72}`;
    x = side(378);
    y = from + 72;
  };

  down(ring);
  const r = y + 66;
  path += ` C14 ${r - 14} 44 ${r} 76 ${r} a30 30 0 0 0 0 -60 a30 30 0 0 0 0 60 l42 0 a30 30 0 0 0 0 -60 a30 30 0 0 0 0 60 C186 ${r} 186 ${r + 44} 120 ${r + 48} S12 ${r + 56} 12 ${r + 110}`;
  y = r + 110;

  const rest = [...gaps];
  if (day) {
    cross(rest.shift()! + 6);
    const { x: dx, y: dy } = day;
    down(dy - 62);
    path += ` C378 ${dy - 34} 372 ${dy - 25} 352 ${dy - 25} L${dx} ${dy - 25} a25 25 0 0 0 0 50 a25 25 0 0 0 0 -50 a26 26.5 0 0 0 0 53 L352 ${dy + 28} C372 ${dy + 28} 378 ${dy + 38} 378 ${dy + 68}`;
    y = dy + 68;
  }
  rest.forEach((gap, i) => {
    // Ngôi nhà bắt đầu từ mép trái, nên ở khoảng cuối chỉ băng qua khi nét đang ở bên phải
    if (i === rest.length - 1 && x < 200) return;
    if (gap + 6 >= y) cross(gap + 6);
  });
  down(house);
  const b = house + 146;
  return `${path} C12 ${b} 60 ${b} 130 ${b} l0 -90 l-18 14 l83 -68 l83 68 l-18 -14 l0 90 l-48 0 l0 -45 a17 17 0 0 0 -34 0 l0 45 L400 ${b}`;
}

const SIZE: Record<string, number> = { C: 6, S: 4, L: 2, l: 2, a: 7 };

/**
 * Tách đường thành từng đoạn độc lập. Trình duyệt tìm một điểm trên đường dài phải đi lại từ đầu,
 * nên lấy điểm trên từng đoạn ngắn thì thiệp dài không bị đứng máy.
 */
export function segments(path: string): string[] {
  const out: string[] = [];
  let x = 0, y = 0;
  let control = { x: 0, y: 0 };
  for (const [, op, args] of path.matchAll(/([MCSLal])([^MCSLal]*)/g)) {
    const n = args!.trim().split(/[ ,]+/).map(Number);
    if (op === "M") {
      [x, y] = n as [number, number];
      continue;
    }
    const size = SIZE[op!]!;
    for (let i = 0; i < n.length; i += size) {
      const v = n.slice(i, i + size);
      // S là C có điểm lái đầu đối xứng với điểm lái của đoạn trước
      const own = op === "S" ? [2 * x - control.x, 2 * y - control.y, ...v] : v;
      out.push(`M${x} ${y} ${op === "S" ? "C" : op}${own.join(" ")}`);
      const [a, b] = v.slice(-2) as [number, number];
      const relative = op === "l" || op === "a";
      [x, y] = relative ? [x + a, y + b] : [a, b];
      control = op === "C" || op === "S" ? { x: v[size - 4]!, y: v[size - 3]! } : { x, y };
    }
  }
  return out;
}
