import { describe, expect, it } from "vitest";
import { monthOf, monthRange, pickMonth, recentMonths } from "./month";

const now = new Date("2027-01-15T03:00:00Z");

describe("tháng báo cáo, giờ Việt Nam", () => {
  it("23h59 cuối tháng và 0h00 đầu tháng sau nằm đúng tháng (AC27)", () => {
    const jan = monthRange("2027-01");
    expect(jan).toEqual({ from: new Date("2026-12-31T17:00:00Z"), to: new Date("2027-01-31T17:00:00Z"), firstDay: "2027-01-01", nextFirstDay: "2027-02-01" });
    expect(monthOf(new Date("2027-01-31T16:59:59Z"))).toBe("2027-01");
    expect(monthOf(new Date("2027-01-31T17:00:00Z"))).toBe("2027-02");
    expect(monthRange("2026-12").nextFirstDay).toBe("2027-01-01");
  });

  it("12 tháng gần nhất, mới trước", () => {
    const months = recentMonths(now);
    expect([months.length, months[0], months[1], months[11]]).toEqual([12, "2027-01", "2026-12", "2026-02"]);
  });

  it("tháng sai, tháng chưa tới hoặc quá cũ thì về tháng này", () => {
    expect(pickMonth("2026-12", now)).toBe("2026-12");
    for (const bad of [undefined, "", "2027-13", "2027-02", "2020-01", "x", ["2026-12"]]) expect(pickMonth(bad, now)).toBe("2027-01");
  });
});
