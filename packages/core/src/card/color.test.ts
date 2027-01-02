import { describe, expect, it } from "vitest";
import { accentTones, NEUTRAL, paletteFromPixels } from "./color";

const px = (list: [number, number, number][], each = 100) =>
  Uint8Array.from(list.flatMap((c) => Array(each).fill([...c, 255]).flat()));
const lum = (h: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
};
const contrast = (a: string, b: string) => {
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
  return (x! + 0.05) / (y! + 0.05);
};

describe("màu lấy từ ảnh", () => {
  it("ảnh gần như không màu thì dùng màu trung tính", () => {
    expect(paletteFromPixels(px([[240, 240, 238], [120, 120, 120]]))).toEqual(NEUTRAL);
  });
  it("bỏ qua màu da", () => expect(paletteFromPixels(px([[224, 178, 150], [250, 250, 250]]))).toEqual(NEUTRAL));
  it("nhận ra màu chủ đạo", () => {
    const { dark } = paletteFromPixels(px([[20, 90, 170], [250, 250, 250]]));
    expect(parseInt(dark.slice(5), 16)).toBeGreaterThan(parseInt(dark.slice(1, 3), 16));
  });
  it("mọi sắc màu đều đọc được chữ", () => {
    for (let r = 0; r <= 255; r += 51) for (let g = 0; g <= 255; g += 51) for (let b = 0; b <= 255; b += 51) {
      const t = accentTones("#" + [r, g, b].map((v) => v.toString(16).padStart(2, "0")).join(""));
      expect(contrast(t.dark, "#ffffff")).toBeGreaterThan(4.5);
      expect(contrast(t.dark, t.light)).toBeGreaterThan(4.5);
    }
  });
});
