import { describe, expect, it } from "vitest";
import { signGuestLink, signToken, verifyGuestLink, verifyToken } from "./tokens";

describe("signToken / verifyToken", () => {
  const secret = "test-secret";
  const payload = { sub: "inv-1", role: "guest" };

  it("roundtrip giữ nguyên payload", () => {
    const token = signToken(secret, payload);
    expect(verifyToken<typeof payload>(secret, token)).toEqual(payload);
  });

  it("sai chữ ký → null", () => {
    const token = signToken(secret, payload);
    const tampered = token.slice(0, -2) + "xx";
    expect(verifyToken<typeof payload>(secret, tampered)).toBeNull();
  });

  it("sai secret → null", () => {
    const token = signToken("secret-a", payload);
    expect(verifyToken<typeof payload>("secret-b", token)).toBeNull();
  });

  it("hết hạn (ttlMs âm) → null", () => {
    const token = signToken(secret, payload, -1);
    expect(verifyToken<typeof payload>(secret, token)).toBeNull();
  });

  it("token không đúng cấu trúc → null thay vì ném lỗi", () => {
    expect(verifyToken<typeof payload>(secret, "khong-phai-token")).toBeNull();
    expect(verifyToken<typeof payload>(secret, "")).toBeNull();
  });
});

describe("signGuestLink / verifyGuestLink", () => {
  const secret = "guest-secret";
  const payload = { invitationId: "inv-1", guestId: "g-1", name: "Bác Hùng" };

  it("roundtrip giữ nguyên guest payload", () => {
    const token = signGuestLink(secret, payload);
    expect(verifyGuestLink(secret, token)).toEqual(payload);
  });

  it("token giả mạo → null (fallback anonymous)", () => {
    expect(verifyGuestLink(secret, "xxx.yyy")).toBeNull();
  });
});
