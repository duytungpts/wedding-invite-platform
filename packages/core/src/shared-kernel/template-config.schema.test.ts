import { describe, expect, it } from "vitest";
import { parseInvitationConfig } from "./template-config.schema";

const validConfig = {
  theme: { primary: "#a63d5f", secondary: "#111111", fontTitle: "Playfair Display", fontBody: "Be Vietnam Pro" },
  musicKey: null,
  sections: [
    { kind: "hero", title: "Minh & Hương", subtitle: "Trân trọng kính mời", coverImage: "https://example.com/cover.jpg" },
    { kind: "countdown", heading: "Đếm ngược ngày chung đôi" },
    { kind: "events", heading: "Thời gian & địa điểm" },
  ],
};

describe("parseInvitationConfig", () => {
  it("nhận config hợp lệ (hero + countdown + events)", () => {
    const parsed = parseInvitationConfig(validConfig);
    expect(parsed.sections).toHaveLength(3);
    expect(parsed.theme.primary).toBe("#a63d5f");
  });

  it("nhận URL nội bộ /media/... cho coverImage và gallery", () => {
    const withLocal = {
      ...validConfig,
      sections: [
        { kind: "hero", title: "A & B", subtitle: "", coverImage: "/media/local/inv-1/a-1600.webp" },
        { kind: "gallery", images: ["/media/local/inv-1/b-1600.webp"] },
      ],
    };
    expect(() => parseInvitationConfig(withLocal)).not.toThrow();
  });

  it("từ chối countdown thiếu heading", () => {
    const bad = {
      ...validConfig,
      sections: [{ kind: "countdown", heading: "" }],
    };
    expect(() => parseInvitationConfig(bad)).toThrow();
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
