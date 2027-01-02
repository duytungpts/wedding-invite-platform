import { describe, expect, it } from "vitest";
import { daysUntil, describeDay, eventInstant, timeText } from "./calendar";

describe("ngày cưới", () => {
  it("thứ, số ngày của tháng và vị trí ngày 1", () => {
    expect(describeDay("2027-02-28")).toMatchObject({ day: 28, month: 2, year: 2027, weekday: "Chủ nhật", monthLength: 28, offset: 0 });
    expect(describeDay("2027-03-20")).toMatchObject({ weekday: "Thứ Bảy", monthLength: 31, offset: 0 });
  });
  it.each([
    ["2027-02-06", "Nhằm ngày 1 tháng 1 năm Đinh Mùi"],
    ["2026-02-17", "Nhằm ngày 1 tháng 1 năm Bính Ngọ"],
    ["2025-01-29", "Nhằm ngày 1 tháng 1 năm Ất Tỵ"],
    ["2025-07-25", "Nhằm ngày 1 tháng 6 nhuận năm Ất Tỵ"],
    ["2023-03-22", "Nhằm ngày 1 tháng 2 nhuận năm Quý Mão"],
  ])("âm lịch của %s", (iso, text) => expect(describeDay(iso).lunar).toBe(text));
  it("đọc giờ theo cách nói thường ngày", () => {
    expect(["10:30", "12:00", "17:05", "18:00", "00:15", ""].map(timeText)).toEqual(["10 giờ 30 sáng", "12 giờ trưa", "5 giờ 5 chiều", "6 giờ tối", "12 giờ 15 sáng", ""]);
  });
  it("giờ lễ là giờ Việt Nam", () => {
    expect(eventInstant({ date: "2027-01-10", time: "18:00" })?.toISOString()).toBe("2027-01-10T11:00:00.000Z");
    expect(eventInstant({ date: "2027-01-10", time: "" })).toBeNull();
  });
  it("đếm ngày theo lịch Việt Nam", () => {
    expect(daysUntil("2027-01-10", new Date("2027-01-08T16:59:00Z"))).toBe(2);
    expect(daysUntil("2027-01-10", new Date("2027-01-08T17:00:00Z"))).toBe(1);
    expect(daysUntil("2027-01-10", new Date("2027-01-12T00:00:00Z"))).toBeLessThan(0);
  });
});
