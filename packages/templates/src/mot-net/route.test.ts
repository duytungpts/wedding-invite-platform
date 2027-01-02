import { describe, expect, it } from "vitest";
import { drawLine, segments, type Marks } from "./route";
import { drawWide } from "./route-wide";

const full: Marks = { cover: 326, ring: 1300, gaps: [1800, 2500, 3200, 3900], day: { x: 200, y: 2200 }, house: 4100 };

/** Mọi điểm cuối của từng đoạn, đã quy về toạ độ thật. */
function ends(path: string) {
  const at: [number, number][] = [];
  let x = 0, y = 0;
  for (const [, op, args] of path.matchAll(/([MCSLal])([^MCSLal]*)/g)) {
    const n = args!.trim().split(/[ ,]+/).map(Number);
    expect(n.every(Number.isFinite)).toBe(true);
    const size = { M: 2, L: 2, l: 2, C: 6, S: 4, a: 7 }[op!]!;
    expect(n.length % size).toBe(0);
    for (let i = 0; i < n.length; i += size) {
      const [a, b] = [n[i + size - 2]!, n[i + size - 1]!];
      [x, y] = op === "l" || op === "a" ? [x + a, y + b] : [a, b];
      at.push([x, y]);
    }
  }
  return at;
}

describe("đường của nét vẽ", () => {
  it("bắt đầu ngoài mép trái, kết thúc ở ngôi nhà rồi ra mép phải", () => {
    const p = ends(drawLine(full));
    expect(p[0]![0]).toBeLessThan(0);
    expect(p.at(-1)).toEqual([400, full.house + 146]);
  });
  it("khoanh tròn đúng ngày cưới", () => {
    const top = [full.day!.x, full.day!.y - 25];
    expect(ends(drawLine(full))).toContainEqual(top);
  });
  it("không ngược lên quá xa", () => {
    let low = 0;
    for (const [, y] of ends(drawLine(full))) {
      expect(y).toBeGreaterThan(low - 175);
      low = Math.max(low, y);
    }
  });
  it("tách được thành từng đoạn ngắn nối liền nhau", () => {
    const path = drawLine(full);
    const parts = segments(path);
    const at = ends(path);
    expect(parts).toHaveLength(at.length - 1);
    parts.forEach((d, i) => {
      const [x, y] = d.match(/^M(\S+) (\S+)/)!.slice(1).map(Number) as [number, number];
      expect([x, y]).toEqual(at[i]);
      expect(d).not.toContain("S");
    });
  });
  it.each<[string, Marks]>([
    ["không có ngày cưới", { ...full, day: null }],
    ["không có album, lời chúc", { ...full, gaps: [1800, 2500] }],
    ["chỉ còn phần đầu và cuối", { cover: 326, ring: 1300, gaps: [1800], day: null, house: 2000 }],
  ])("vẫn liền khi %s", (_, marks) => {
    const p = ends(drawLine(marks));
    expect(p.at(-1)).toEqual([400, marks.house + 146]);
    for (const [x] of p) expect(x).toBeGreaterThan(-20);
  });
});

describe("đường của nét vẽ trên máy tính", () => {
  const wide: Marks = { cover: 100, ring: 1200, gaps: [1700, 2700, 3800, 5000], day: { x: 400, y: 2300 }, house: 5300 };

  it("bắt đầu ngoài mép trái, khoanh ngày cưới, kết thúc ngoài mép phải", () => {
    const p = ends(drawWide(wide));
    expect(p[0]![0]).toBeLessThan(0);
    expect(p).toContainEqual([400, 2270]);
    expect(p.at(-1)).toEqual([1800, wide.house + 245]);
  });
  it.each<[string, Marks]>([
    ["đủ phần", wide],
    ["không có ngày cưới", { ...wide, day: null }],
    ["không có album, lời chúc", { ...wide, gaps: [1700, 2700], house: 3000 }],
    ["chỉ còn phần đầu và cuối", { cover: 100, ring: 1200, gaps: [1700], day: null, house: 2000 }],
  ])("liền một nét khi %s", (_, marks) => {
    const path = drawWide(marks);
    const at = ends(path);
    expect(segments(path)).toHaveLength(at.length - 1);
    expect(at.at(-1)).toEqual([1800, marks.house + 245]);
    // Nét vào ngôi nhà từ mép trái
    expect(at.at(-14)![0]).toBe(30);
  });
});
