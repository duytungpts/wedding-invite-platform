import { describe, expect, it } from "vitest";
import { signOpsSession, verifyOpsPassword, verifyOpsSession } from "./auth";

describe("Ops Control Plane auth", () => {
  it("verifyOpsPassword chỉ khớp đúng token", () => {
    expect(verifyOpsPassword("my-secret", "my-secret")).toBe(true);
    expect(verifyOpsPassword("wrong", "my-secret")).toBe(false);
    expect(verifyOpsPassword("", "my-secret")).toBe(false);
  });

  it("signOpsSession → verifyOpsSession hợp lệ trong 7 ngày và từ chối khi hết hạn / bị sửa", () => {
    const t0 = Date.parse("2026-05-01T00:00:00Z");
    const cookie = signOpsSession("secret-1", t0);

    expect(verifyOpsSession(cookie, "secret-1", t0 + 1000)).toBe(true);
    expect(verifyOpsSession(cookie, "wrong-secret", t0 + 1000)).toBe(false);
    expect(verifyOpsSession(`${cookie}x`, "secret-1", t0 + 1000)).toBe(false);
    expect(verifyOpsSession(cookie, "secret-1", t0 + 8 * 86400 * 1000)).toBe(false);
  });
});
