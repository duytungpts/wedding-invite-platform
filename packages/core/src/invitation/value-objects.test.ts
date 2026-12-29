import { describe, expect, it } from "vitest";
import {
  BrandTokens,
  EventInfo,
  InvalidBrandError,
  InvalidDateError,
  InvalidEventError,
  InvalidSlugError,
  Slug,
  WeddingDate,
} from "./value-objects";

describe("Slug", () => {
  it("slugify bỏ dấu tiếng Việt và ký tự đặc biệt", () => {
    expect(Slug.slugify("Minh Hương")).toBe("minh-huong");
    expect(Slug.slugify("Đám cưới 2026!")).toBe("dam-cuoi-2026");
  });

  it("slugify gộp nhiều khoảng trắng/thanh ngang thành một dấu gạch", () => {
    expect(Slug.slugify("  Minh   --  Hương  ")).toBe("minh-huong");
  });

  it("from trả về slug hợp lệ", () => {
    expect(Slug.from("Minh Hương").toString()).toBe("minh-huong");
  });

  it("from ném InvalidSlugError khi slugify ra rỗng", () => {
    expect(() => Slug.from("!!!")).toThrow(InvalidSlugError);
    expect(() => Slug.from("   ")).toThrow(InvalidSlugError);
  });
});

describe("WeddingDate", () => {
  it("nhận ngày lịch hợp lệ và roundtrip đúng", () => {
    expect(WeddingDate.from("2026-05-18").valueOf()).toBe("2026-05-18");
  });

  it("ném InvalidDateError khi ngày không tồn tại", () => {
    expect(() => WeddingDate.from("2026-02-30")).toThrow(InvalidDateError);
  });

  it("ném InvalidDateError khi chuỗi không phải ngày", () => {
    expect(() => WeddingDate.from("abc")).toThrow(InvalidDateError);
  });
});

describe("EventInfo", () => {
  it("event hoàn chỉnh khi đủ label/datetime/location", () => {
    const e = EventInfo.from("Lễ Tân Hôn", "2026-05-18T08:00:00Z", "Nhà gái");
    expect(e.isComplete()).toBe(true);
    expect(e.fields.label).toBe("Lễ Tân Hôn");
    expect(e.fields.location).toBe("Nhà gái");
  });

  it("ném InvalidEventError khi label rỗng", () => {
    expect(() => EventInfo.from("   ", "2026-05-18T08:00:00Z", "Nhà trai")).toThrow(
      InvalidEventError,
    );
  });

  it("ném InvalidEventError khi datetime không parse", () => {
    expect(() => EventInfo.from("Lễ Vu Quy", "abc", "Nhà trai")).toThrow(InvalidEventError);
  });

  it("ném InvalidEventError khi location rỗng", () => {
    expect(() => EventInfo.from("Lễ Vu Quy", "2026-05-18T08:00:00Z", "  ")).toThrow(
      InvalidEventError,
    );
  });
});

describe("BrandTokens", () => {
  it("nhận cặp màu hex hợp lệ", () => {
    const b = BrandTokens.from("#a63d5f", "#111111");
    expect(b.primary).toBe("#a63d5f");
  });

  it("ném InvalidBrandError khi màu sai định dạng", () => {
    expect(() => BrandTokens.from("#zzzzz", "#111111")).toThrow(InvalidBrandError);
    expect(() => BrandTokens.from("#12345", "#111111")).toThrow(InvalidBrandError);
  });
});
