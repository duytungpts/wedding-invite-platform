import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { getMusicTrack } from "./music-registry";
import { parseInvitationConfig } from "./template-config.schema";
import { TEMPLATE_REGISTRY, getTemplateDef } from "./template-registry";

describe("TEMPLATE_REGISTRY (data, không React)", () => {
  it("có đúng 18 mẫu (12 cơ bản + 6 signature) với id/name xác định", () => {
    expect(TEMPLATE_REGISTRY).toHaveLength(18);
    expect(TEMPLATE_REGISTRY.map((t) => t.id)).toEqual([
      "classic",
      "modern",
      "korea",
      "vibrant",
      "vintage",
      "minimal",
      "floral",
      "coastal",
      "mountain",
      "contemporary",
      "royal",
      "vietnam",
      "song-hy",
      "vogue",
      "sage-arch",
      "cinema-film",
      "celestial",
      "red-vow",
    ]);
    expect(getTemplateDef("classic")?.name).toBe("Cổ điển");
    expect(getTemplateDef("song-hy")?.name).toBe("Song Hỷ Hoàng Kim");
    expect(getTemplateDef("vogue")?.name).toBe("Tạp Chí Vogue");
  });

  it("id lạ → null", () => {
    expect(getTemplateDef("nope")).toBeNull();
  });

  it("Lời Hẹn Đỏ Son có đủ ảnh bìa, chân dung, album và nhạc nền", () => {
    const config = getTemplateDef("red-vow")!.defaultConfig;
    const cover = config.sections.find((s) => s.kind === "hero")!.coverImage;
    const gallery = config.sections.find((s) => s.kind === "gallery")!.images;
    const photos = new Set([cover, ...gallery]);
    expect(photos.size).toBe(7);
    for (const photo of photos) {
      expect(existsSync(join(import.meta.dirname, "../../../../apps/web/public", photo)), photo).toBe(true);
    }
    expect(getMusicTrack(config.musicKey)).not.toBeNull();
  });

  it("mọi defaultConfig đều pass qua parseInvitationConfig (tự nhất quán)", () => {
    for (const t of TEMPLATE_REGISTRY) {
      expect(() => parseInvitationConfig(t.defaultConfig)).not.toThrow();
    }
  });
});
