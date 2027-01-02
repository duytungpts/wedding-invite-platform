import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { getMusicTrack, MUSIC_REGISTRY } from "./music-registry";

describe("MUSIC_REGISTRY", () => {
  it("có ít nhất 3 track với key duy nhất", () => {
    expect(MUSIC_REGISTRY.length).toBeGreaterThanOrEqual(3);
    const keys = MUSIC_REGISTRY.map((t) => t.key);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it("mọi file nhạc đều tồn tại trên disk tại apps/web/public/music", () => {
    const musicDir = path.resolve(import.meta.dirname, "../../../../apps/web/public/music");
    for (const track of MUSIC_REGISTRY) {
      const filePath = path.join(musicDir, track.key);
      expect(fs.existsSync(filePath), `Thiếu file nhạc ${filePath}`).toBe(true);
      expect(fs.statSync(filePath).size).toBeGreaterThan(1000);
    }
  });

  it("getMusicTrack trả track hoặc null cho key lạ", () => {
    expect(getMusicTrack("piano-romance.mp3")?.title).toBe("Piano Lãng Mạn");
    expect(getMusicTrack("unknown.mp3")).toBeNull();
    expect(getMusicTrack(null)).toBeNull();
  });
});
