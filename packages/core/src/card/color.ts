// Ba tông màu của thiệp, tính trong không gian OKLCH để mọi sắc màu có cùng độ sáng.

export interface Tones {
  dark: string;
  light: string;
  mid: string;
}

export const NEUTRAL: Tones = { dark: "#3a3633", light: "#f4f3f1", mid: "#d8d4ce" };

const toLinear = (c: number) => (c / 255 <= 0.04045 ? c / 255 / 12.92 : ((c / 255 + 0.055) / 1.055) ** 2.4);

/** Đủ đậm để đọc chữ trắng trên nền màu này, hoặc chữ màu này trên nền trắng. */
export function readsOnWhite(hex: string): boolean {
  const [r, g, b] = [1, 3, 5].map((i) => toLinear(parseInt(hex.slice(i, i + 2), 16))) as [number, number, number];
  return 1.05 / (0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05) >= 4.5;
}

function toLch(R: number, G: number, B: number): [number, number, number] {
  const r = toLinear(R), g = toLinear(G), b = toLinear(B);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const q = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    Math.hypot(a, q),
    ((Math.atan2(q, a) * 180) / Math.PI + 360) % 360,
  ];
}

function toHex(L: number, C: number, h: number): string {
  for (;;) {
    const a = C * Math.cos((h * Math.PI) / 180), q = C * Math.sin((h * Math.PI) / 180);
    const l = (L + 0.3963377774 * a + 0.2158037573 * q) ** 3;
    const m = (L - 0.1055613458 * a - 0.0638541728 * q) ** 3;
    const s = (L - 0.0894841775 * a - 1.291485548 * q) ** 3;
    const v = [
      4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
      -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
      -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
    ];
    if ((Math.min(...v) > -0.002 && Math.max(...v) < 1.002) || C < 0.004) {
      return (
        "#" +
        v
          .map((c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * Math.max(c, 0) ** (1 / 2.4) - 0.055))
          .map((c) => Math.max(0, Math.min(255, Math.round(255 * c))).toString(16).padStart(2, "0"))
          .join("")
      );
    }
    C *= 0.95; // màu nằm ngoài dải hiển thị thì giảm độ tươi
  }
}

export function tonesFromHue(h: number, C = 0.125): Tones {
  return { dark: toHex(0.41, C, h), light: toHex(0.965, Math.min(0.014, C / 6), h), mid: toHex(0.87, Math.min(0.05, C / 2), h) };
}

export function accentTones(hex: string): Tones {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as [number, number, number];
  const [, C, h] = toLch(r, g, b);
  return C < 0.03 ? NEUTRAL : tonesFromHue(h, Math.min(C, 0.15));
}

/** rgba: điểm ảnh của ảnh bìa đã thu nhỏ, 4 byte mỗi điểm. */
export function paletteFromPixels(rgba: Uint8Array): Tones {
  const hues: number[] = Array(36).fill(0);
  let colored = 0;
  for (let i = 0; i < rgba.length; i += 4) {
    const [L, C, h] = toLch(rgba[i]!, rgba[i + 1]!, rgba[i + 2]!);
    const skin = h > 35 && h < 85 && C < 0.13;
    if (C < 0.035 || L < 0.12 || skin) continue;
    hues[Math.floor(h / 10)]! += C;
    colored++;
  }
  if (colored / (rgba.length / 4) < 0.12) return NEUTRAL;
  const smooth = hues.map((v, i) => hues[(i + 35) % 36]! + v * 2 + hues[(i + 1) % 36]!);
  return tonesFromHue(smooth.indexOf(Math.max(...smooth)) * 10 + 5);
}
