import { describe, expect, it } from "vitest";
import { addMonths, canRaise, endOfDay, giftYearStart, today, usableTemplates } from "./rules.ts";
import type { Template } from "./types.ts";

const t = (id: string, required: Template["required"], state: Template["state"] = "on_sale"): Template => ({ id, name: id, required, state, price: null, collections: [] });
const ids = (l: { id: string }[]) => l.map((x) => x.id);

describe("mẫu được dùng theo gói", () => {
  const all = [t("a", "basic"), t("b", "pro"), t("c", "ultra"), t("le", "retail"), t("nhap", "basic", "draft"), t("cu", "basic", "stopped")];
  it("gói cao có cả mẫu của gói thấp", () => {
    expect(ids(usableTemplates("basic", all))).toEqual(["a", "cu"]);
    expect(ids(usableTemplates("pro", all))).toEqual(["a", "b", "cu"]);
    expect(ids(usableTemplates("ultra", all))).toEqual(["a", "b", "c", "cu"]);
  });
  it("mẫu bán lẻ chỉ có khi đã mua hoặc được tặng, kể cả mẫu của gói cao hơn", () => {
    expect(ids(usableTemplates("basic", all, new Set(["le", "c"])))).toEqual(["a", "c", "le", "cu"]);
  });
});

describe("đổi quyền dùng của mẫu", () => {
  it("chỉ mẫu nháp được chuyển lên quyền cao hơn, chuyển xuống lúc nào cũng được", () => {
    expect(canRaise(t("a", "basic", "draft"), "pro")).toBe(true);
    expect(canRaise(t("a", "basic"), "pro")).toBe(false);
    expect(canRaise(t("a", "basic", "stopped"), "retail")).toBe(false);
    expect(canRaise(t("a", "ultra"), "basic")).toBe(true);
    expect(canRaise(t("a", "pro"), "pro")).toBe(true);
  });
});

describe("ngày theo giờ Việt Nam", () => {
  it("sau 17 giờ quốc tế đã là ngày hôm sau", () => {
    expect(today(new Date("2027-01-01T16:59:59Z"))).toBe("2027-01-01");
    expect(today(new Date("2027-01-01T17:00:00Z"))).toBe("2027-01-02");
    expect(endOfDay("2027-01-01").toISOString()).toBe("2027-01-01T17:00:00.000Z");
  });
  it("cộng 12 tháng, ngày 29/2 lùi về 28/2", () => {
    expect(addMonths("2027-01-31", 12)).toBe("2028-01-31");
    expect(addMonths("2028-02-29", 12)).toBe("2029-02-28");
  });
});

describe("năm tính lượt tặng", () => {
  const start = (day: string, from = "2027-01-10", to = "2028-01-10") => giftYearStart(from, to, day);
  it("năm đầu gồm cả ngày bắt đầu và ngày cuối", () => {
    for (const day of ["2027-01-10", "2027-01-11", "2028-01-10"]) expect(start(day)).toBe("2027-01-10");
  });
  it("đã gia hạn thì năm sau bắt đầu sau ngày hết hạn cũ", () => {
    expect(start("2027-06-01", "2027-01-10", "2029-01-10")).toBe("2027-01-10");
    expect(start("2028-01-11", "2027-01-10", "2029-01-10")).toBe("2028-01-11");
  });
  it("gia hạn muộn thì tính lại từ ngày gia hạn", () => {
    expect(start("2028-03-01", "2028-03-01", "2029-03-01")).toBe("2028-03-01");
    expect(start("2028-03-02", "2028-03-01", "2029-03-01")).toBe("2028-03-01");
  });
});
