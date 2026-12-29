import { describe, expect, it } from "vitest";
import { parseInvitationConfig } from "./template-config.schema";

const validConfig = {
  theme: { primary: "#a63d5f", secondary: "#111111", fontTitle: "Playfair Display", fontBody: "Be Vietnam Pro" },
  musicKey: null,
  sections: [
    { kind: "hero", title: "Minh & Hương", subtitle: "Trân trọng kính mời", coverImage: "https://example.com/cover.jpg" },
    { kind: "events", heading: "Thời gian & địa điểm" },
  ],
};

describe("parseInvitationConfig", () => {
  it("nhận config hợp lệ (hero + events)", () => {
    const parsed = parseInvitationConfig(validConfig);
    expect(parsed.sections).toHaveLength(2);
    expect(parsed.theme.primary).toBe("#a63d5f");
  });

  it("từ chối section kind lạ", () => {
    const bad = { ...validConfig, sections: [{ kind: "magic" }] };
    expect(() => parseInvitationConfig(bad)).toThrow();
  });

  it("từ chối gallery không có ảnh", () => {
    const bad = {
      ...validConfig,
      sections: [{ kind: "gallery", images: [] }],
    };
    expect(() => parseInvitationConfig(bad)).toThrow();
  });

  it("từ chối thiếu theme", () => {
    const { theme: _theme, ...noTheme } = validConfig;
    expect(() => parseInvitationConfig(noTheme)).toThrow();
  });
});
