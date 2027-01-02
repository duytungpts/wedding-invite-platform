import { describe, expect, it } from "vitest";
import type { Agency } from "@wedding/license-worker/types";
import { createCommand, health, readMoney, viDate, viDay } from "./agency";

const now = new Date("2027-03-01T03:00:00Z");
const base: Agency = {
  id: "studioa", licenseKey: "lic_abc", name: "Studio A", domain: "studioa.vn", email: "a@example.com", plan: "basic", nextPlan: null,
  expiresOn: "2027-12-31", blocked: false, ready: true, usedBytes: 0, lastSeenAt: "2027-03-01T02:58:00Z",
};
const label = (patch: Partial<Agency>) => health({ ...base, ...patch }, now).label;

describe("tình trạng đại lý", () => {
  it("nêu việc cần xử lý trước", () => {
    expect(label({})).toBe("Hoạt động");
    expect(label({ ready: false })).toBe("Chưa bàn giao");
    expect(label({ blocked: true })).toBe("Đang khóa");
    expect(label({ expiresOn: "2027-02-28" })).toBe("Hết hạn");
    expect(label({ expiresOn: "2027-03-01" })).toBe("Còn 0 ngày");
    expect(label({ expiresOn: "2027-03-31" })).toBe("Còn 30 ngày");
    expect(label({ expiresOn: "2027-04-01" })).toBe("Hoạt động");
    expect(label({ lastSeenAt: "2027-03-01T02:44:00Z" })).toBe("Mất kết nối");
  });
});

it("lệnh tạo site bọc tên có dấu nháy, không chạy được lệnh lạ", () => {
  const cmd = createCommand({ ...base, name: `Hoa's; $(rm -rf /) "X"` }, "https://trung-tam.example.com", undefined);
  expect(cmd).toContain(`'Hoa'\\''s; $(rm -rf /) "X"'`);
  expect(cmd).toContain("LICENSE_KEY=lic_abc");
  expect(cmd).toContain("site.sh create studioa studioa.vn a@example.com");
});

it("ngày kiểu Việt Nam", () => expect(viDate("2027-12-31")).toBe("31/12/2027"));

describe("tiền và ngày", () => {
  it("đọc giá gõ kiểu Việt Nam, chữ lạ thì không đoán", () => {
    for (const s of ["400000", "400.000", " 400,000 ", "400.000đ"]) expect(readMoney(s)).toBe(400_000);
    for (const s of ["", "400k", "-5", "400.5", "abc"]) expect(readMoney(s)).toBeNull();
  });
  it("gửi sau 17 giờ quốc tế là ngày hôm sau ở Việt Nam", () => {
    expect(viDay("2027-01-01T17:00:00Z")).toBe("02/01/2027");
  });
});
