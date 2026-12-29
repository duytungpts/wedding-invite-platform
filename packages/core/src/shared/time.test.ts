import { describe, expect, it } from "vitest";
import { parseLocalDateTime, toDateTimeInputValue } from "./time";

describe("parseLocalDateTime (giờ VN cố định UTC+7)", () => {
  it("datetime-local không múi giờ → hiểu là giờ VN (I3: không trôi 7h)", () => {
    expect(parseLocalDateTime("2026-05-18T08:00").toISOString()).toBe("2026-05-18T01:00:00.000Z");
  });

  it("có offset tường minh → giữ nguyên offset", () => {
    expect(parseLocalDateTime("2026-05-18T08:00:00+07:00").toISOString()).toBe("2026-05-18T01:00:00.000Z");
    expect(parseLocalDateTime("2026-05-18T08:00:00Z").toISOString()).toBe("2026-05-18T08:00:00.000Z");
  });

  it("chuỗi không parse được → RangeError", () => {
    expect(() => parseLocalDateTime("khong-phai-thoi-gian")).toThrow(RangeError);
  });
});

describe("toDateTimeInputValue", () => {
  it("format instant thành giờ VN", () => {
    expect(toDateTimeInputValue(new Date("2026-05-18T01:00:00Z"))).toBe("2026-05-18T08:00");
  });

  it("roundtrip parse → format giữ nguyên số giờ người dùng nhập", () => {
    const input = "2026-05-18T15:30";
    expect(toDateTimeInputValue(parseLocalDateTime(input))).toBe(input);
  });
});
