import { describe, expect, it } from "vitest";
import { PolicyBlockedError } from "../invitation/errors";
import { AccessPolicy, assertAdminWrite } from "./policy";
import { StaticLicenseVerifier } from "../testing/in-memory";

const now = new Date("2026-03-01T00:00:00Z");
const day = 24 * 60 * 60 * 1000;

describe("AccessPolicy.decide", () => {
  it("active: mọi quyền mở, không banner", () => {
    expect(AccessPolicy.decide("active", now, null)).toEqual({
      publicView: true,
      publicRespond: true,
      adminWrite: true,
      marketingBanner: false,
    });
  });

  it("grace: như active (offline grace không phạt)", () => {
    const d = AccessPolicy.decide("grace", now, null);
    expect(d.adminWrite).toBe(true);
    expect(d.marketingBanner).toBe(false);
  });

  it("lapsed + lễ còn 30 ngày → khách vẫn xem + gửi RSVP, admin bị khóa", () => {
    const d = AccessPolicy.decide("lapsed", now, new Date(now.getTime() + 30 * day));
    expect(d).toEqual({ publicView: true, publicRespond: true, adminWrite: false, marketingBanner: true });
  });

  it("lapsed + lễ đã qua 8 ngày → ngưng nhận RSVP", () => {
    const d = AccessPolicy.decide("lapsed", now, new Date(now.getTime() - 8 * day));
    expect(d.publicRespond).toBe(false);
    expect(d.publicView).toBe(true);
  });

  it("lapsed + lễ cách 6 ngày (trong cửa sổ +7) → vẫn nhận", () => {
    expect(AccessPolicy.decide("lapsed", now, new Date(now.getTime() + 6 * day)).publicRespond).toBe(true);
  });

  it("lapsed + không biết ngày lễ (chưa publish event) → ngưng nhận RSVP", () => {
    expect(AccessPolicy.decide("lapsed", now, null).publicRespond).toBe(false);
  });

  it("lapsed luôn chặn admin write và bật banner", () => {
    const d = AccessPolicy.decide("lapsed", now, new Date(now.getTime() + 100 * day));
    expect(d.adminWrite).toBe(false);
    expect(d.marketingBanner).toBe(true);
  });
});

describe("assertAdminWrite", () => {
  it("active → cho phép (không ném)", async () => {
    await expect(assertAdminWrite(new StaticLicenseVerifier("active"), { now: () => now })).resolves.toBeUndefined();
  });

  it("grace → cho phép", async () => {
    await expect(assertAdminWrite(new StaticLicenseVerifier("grace"), { now: () => now })).resolves.toBeUndefined();
  });

  it("lapsed → PolicyBlockedError dù lễ còn xa (C2: enforcement bắt buộc có)", async () => {
    await expect(
      assertAdminWrite(new StaticLicenseVerifier("lapsed"), { now: () => now }),
    ).rejects.toThrow(PolicyBlockedError);
  });
});
