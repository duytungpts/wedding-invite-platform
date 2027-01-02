import { describe, expect, it } from "vitest";
import { arrangeAlbum, cropPosition, photoKind } from "./album";

const P = { width: 900, height: 1200 };
const L = { width: 1200, height: 800 };
const S = { width: 1000, height: 1000 };
const ALL = ["P", "L", "PP", "LPP", "PPL"];
const names = (ph: typeof P[], pats = ALL) => arrangeAlbum(ph, pats).map((r) => r.pattern);

describe("xếp album", () => {
  it("phân loại theo tỉ lệ", () => {
    expect([P, L, S].map(photoKind)).toEqual(["P", "L", "S"]);
  });
  it("không có ảnh thì không có hàng nào", () => expect(names([])).toEqual([]));
  it("ảnh ngang luôn vào khung ngang", () => expect(names([L, L, L])).toEqual(["L", "L", "L"]));
  it("ghép ba ảnh dọc và ngang vào một hàng", () => expect(names([L, P, P])).toEqual(["LPP"]));
  it("ảnh vuông lấp được cả hai loại khung", () => expect(names([S, P, P])).toEqual(["LPP"]));

  it("số ảnh và thứ tự luôn được giữ, không ảnh nào sai chiều", () => {
    let seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (const pats of [ALL, ["P", "L"], ["P", "L", "PP", "LPP"]]) {
      for (let t = 0; t < 400; t++) {
        const ph = Array.from({ length: Math.floor(rnd() * 31) }, () => [P, L, S][Math.floor(rnd() * 3)]!);
        const rows = arrangeAlbum(ph, pats);
        expect(rows.flatMap((r) => r.photos)).toEqual(ph);
        for (const r of rows) r.photos.forEach((p, i) => photoKind(p) !== "S" && expect(photoKind(p)).toBe(r.pattern[i]));
      }
    }
  });
});

describe("cắt ảnh theo điểm giữ", () => {
  it("cùng tỉ lệ thì đứng giữa", () => expect(cropPosition({ x: 0.9, y: 0.1 }, 0.75, 0.75)).toEqual({ x: 50, y: 50 }));
  it("ảnh ngang vào khung dọc thì dời theo chiều ngang", () => {
    expect(cropPosition({ x: 0.5, y: 0.4 }, 1.5, 0.75)).toEqual({ x: 50, y: 50 });
    expect(cropPosition({ x: 0.4, y: 0.4 }, 1.5, 0.75).x).toBeCloseTo(30);
    expect(cropPosition({ x: 0, y: 0.4 }, 1.5, 0.75).x).toBe(0);
  });
  it("ảnh dọc vào khung ngang thì dời theo chiều dọc", () => {
    expect(cropPosition({ x: 0.5, y: 0.3 }, 0.75, 1.5).y).toBeCloseTo(10);
  });
});
