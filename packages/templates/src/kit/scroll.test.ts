import { describe, expect, it } from "vitest";
import { coverAmount, drift, heldProgress, passRange, progress, wordsLit } from "./scroll";

describe("tính chuyển động khi cuộn", () => {
  it("cảnh giữ lại chạy từ 0 đến 1 đúng trong quãng giữ", () => {
    const at = (y: number) => heldProgress({ top: 1000, height: 1600 }, y, 800);
    expect([500, 1000, 1400, 1800, 2500].map(at)).toEqual([0, 0, 0.5, 1, 1]);
  });
  it("cảnh không cao hơn màn hình thì không chia cho 0", () => {
    expect(heldProgress({ top: 0, height: 800 }, 0, 800)).toBe(0);
    expect(heldProgress({ top: 0, height: 800 }, 10, 800)).toBe(1);
  });
  it("cảnh đi qua xong trước khi hết trang, kể cả phần cuối thiệp", () => {
    const mid = passRange({ top: 3000, height: 200 }, 800, 9000);
    expect(mid).toEqual({ from: 2264, to: 2740 });
    const last = passRange({ top: 3000, height: 200 }, 800, 2400);
    expect(last.to).toBe(2396);
    expect(progress(2400, last)).toBe(1);
  });
  it("cảnh ở đầu trang vẫn có quãng chạy", () => {
    const r = passRange({ top: 10, height: 100 }, 800, 5000);
    expect(r.to).toBeGreaterThan(r.from);
  });
  it("lời mời sáng hết trước khi ra khỏi màn hình", () => {
    const box = { top: 1000, height: 300 };
    expect(wordsLit(box, 0, 800, 20)).toBe(0);
    expect(wordsLit(box, 1000, 800, 20)).toBe(20);
  });
  it("lớp bị che dần khi lớp sau vào màn hình", () => {
    expect([0, 1000, 1400, 1800, 3000].map((y) => coverAmount(1800, y, 800))).toEqual([0, 0, 0.5, 1, 1]);
  });
  it("trôi nhẹ từ 1 đến -1, giữa màn hình là 0", () => {
    const box = { top: 1000, height: 200 };
    expect(drift(box, 700, 800)).toBe(0);
    expect(drift(box, 0, 800)).toBe(1);
    expect(drift(box, 5000, 800)).toBe(-1);
  });
});
