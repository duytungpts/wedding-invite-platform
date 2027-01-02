// Đường của nét vẽ trên máy tính, trong khung rộng 1200. Cùng các mốc với bản điện thoại ở route.ts.
import type { Marks } from "./route";

const LEFT = 30;
const RIGHT = 1170;

/** Các điểm "x y" tính từ một gốc. */
const from = (x0: number, y0: number, points: string) =>
  points.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x: string, y: string) => `${x0 + Number(x)} ${y0 + Number(y)}`);

// Vòng trên và bên phải ảnh bìa, lượn dưới chân ảnh
const COVER = "M-600 60 C-300 -90 0 -66 250 -46 S602 -90 606 60 S592 470 600 560 C606 720 330 664 200 676 C120 684 110 758 185 778";
// Trái tim, gốc ở mũi nhọn, rồi ra mép trái
const HEART = " C253 788 291 836 330 870 C253 819 233 751 284 741 C311 736 328 761 330 778 C333 758 352 734 379 741 C427 754 403 819 330 870 C253 918 30 887 30 1006";

export function drawWide({ cover, ring, gaps, day, house }: Marks): string {
  let path = from(0, cover, COVER + HEART);
  let x = LEFT;
  let y = cover + 1006;

  const down = (to: number) => {
    if (to <= y) return;
    const sway = (x === LEFT ? -1 : 1) * Math.min(12, (to - y) * 0.04);
    path += ` C${x - sway} ${y + (to - y) * 0.3} ${x + sway} ${y + (to - y) * 0.7} ${x} ${to}`;
    y = to;
  };
  /** Băng sang mép bên kia, lượn một vòng ở giữa. */
  const cross = (at: number) => {
    down(at);
    const side = (a: number) => (x === LEFT ? a : 1200 - a);
    const p = (a: number, b: number) => `${side(a)} ${at + b}`;
    path += ` C${p(30, 110)} ${p(320, 140)} ${p(560, 60)} C${p(680, 20)} ${p(700, -70)} ${p(600, -70)} C${p(500, -70)} ${p(520, 20)} ${p(640, 60)} C${p(880, 140)} ${p(1170, 60)} ${p(1170, 200)}`;
    x = side(RIGHT);
    y = at + 200;
  };

  // Cặp nhẫn ở giữa, nét đi sau lưng ảnh cô dâu và chú rể
  const r = ring + 170;
  down(r - 130);
  path += ` C30 ${r - 20} 120 ${r} 250 ${r} L555 ${r} a70 70 0 0 0 0 -140 a70 70 0 0 0 0 140 l90 0 a70 70 0 0 0 0 -140 a70 70 0 0 0 0 140 L950 ${r} C1080 ${r} 1170 ${r + 20} 1170 ${r + 140}`;
  x = RIGHT;
  y = r + 140;

  const rest = [...gaps];
  if (day) {
    cross(rest.shift()! + 80);
    const { x: dx, y: dy } = day;
    down(dy - 90);
    path += ` C30 ${dy - 45} 45 ${dy - 30} 80 ${dy - 30} L${dx} ${dy - 30} a30 30 0 0 1 0 60 a30 30 0 0 1 0 -60 a31 31.5 0 0 1 0 63 L80 ${dy + 33} C45 ${dy + 33} 30 ${dy + 48} 30 ${dy + 90}`;
    y = dy + 90;
  }
  rest.forEach((gap, i) => {
    // Ngôi nhà bắt đầu từ mép trái, nên ở khoảng cuối chỉ băng qua khi nét đang ở bên phải
    if (i === rest.length - 1 && x === LEFT) return;
    if (gap + 80 >= y) cross(gap + 80);
  });
  down(house);
  const b = house + 245;
  return `${path} C30 ${b} 90 ${b} 200 ${b} L480 ${b} l0 -140 l-34 26 l154 -126 l154 126 l-34 -26 l0 140 l-84 0 l0 -72 a36 36 0 0 0 -72 0 l0 72 L1800 ${b}`;
}
