import { describe, expect, it } from "vitest";
import {
  BrandTokens,
  InvalidBrandError,
  InvalidSlugError,
  Slug,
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
