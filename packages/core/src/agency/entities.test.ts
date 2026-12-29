import { describe, expect, it } from "vitest";
import { AgencyProfile, UnknownTemplateError } from "./entities";
import { BrandTokens } from "../invitation/value-objects";

describe("AgencyProfile", () => {
  it("tạo profile hợp lệ", () => {
    const p = AgencyProfile.from({
      agencyId: "local",
      name: "Studio Hoàng Kim",
      logoKey: null,
      brand: BrandTokens.from("#a63d5f", "#3d2b2e"),
      enabledTemplates: ["classic"],
      domain: null,
    });
    expect(p.name).toBe("Studio Hoàng Kim");
  });

  it("enableTemplate id không trong knownIds → UnknownTemplateError", () => {
    const p = AgencyProfile.from({
      agencyId: "local",
      name: "Studio",
      logoKey: null,
      brand: BrandTokens.from("#a63d5f", "#3d2b2e"),
      enabledTemplates: ["classic"],
      domain: null,
    });
    expect(() => p.enableTemplate("t9", ["classic", "modern"])).toThrow(UnknownTemplateError);
    expect(() => p.enableTemplate("modern", ["classic", "modern"])).not.toThrow();
    expect(p.enabledTemplates).toContain("modern");
  });
});
