import { describe, expect, it } from "vitest";
import { GuestResponse } from "../guest-response/entities";
import {
  FixedClock,
  InMemoryAdminUserRepository,
  InMemoryAgencyProfileRepository,
  InMemoryGuestResponseRepository,
  InMemoryRateLimiter,
  InMemorySummaryStore,
  StaticLicenseVerifier,
} from "./in-memory";

describe("InMemoryGuestResponseRepository", () => {
  it("appendOrReplaceGuestResponse latest-wins theo guestId", async () => {
    const repo = new InMemoryGuestResponseRepository();
    const clock = new FixedClock(new Date("2026-04-01T09:00:00Z"));
    const first = GuestResponse.rsvp({
      id: "r-1", agencyId: "local", invitationId: "inv-1", source: { kind: "guest", guestId: "g-1" },
      senderName: "Bác Hùng", attending: true, partySize: 2, message: "", ipHash: "ip", createdAt: clock.now(),
    });
    await repo.appendOrReplaceGuestResponse(first);
    const second = GuestResponse.rsvp({
      id: "r-2", agencyId: "local", invitationId: "inv-1", source: { kind: "guest", guestId: "g-1" },
      senderName: "Bác Hùng", attending: false, partySize: 0, message: "", ipHash: "ip", createdAt: clock.now(),
    });
    await repo.appendOrReplaceGuestResponse(second);
    const all = await repo.listByInvitation("inv-1");
    expect(all).toHaveLength(1);
    expect(all[0]?.attending).toBe(false);
  });

  it("update() lưu trạng thái approved của wish", async () => {
    const repo = new InMemoryGuestResponseRepository();
    const wish = GuestResponse.wish({
      id: "w-1", agencyId: "local", invitationId: "inv-1", source: { kind: "guest", guestId: "g-9" },
      senderName: "Bác Ba", message: "Chúc mừng!", ipHash: "ip", createdAt: new Date("2026-04-01T09:00:00Z"),
    });
    await repo.append(wish);
    expect((await repo.listByInvitation("inv-1"))[0]?.approved).toBe(false);
    wish.approve();
    await repo.update(wish);
    expect((await repo.listByInvitation("inv-1"))[0]?.approved).toBe(true);
  });
});

describe("InMemorySummaryStore", () => {
  it("recount đếm yes/no theo guest unique, wish chỉ đếm approved", async () => {
    const repo = new InMemoryGuestResponseRepository();
    const store = new InMemorySummaryStore(repo);
    const at = new Date("2026-04-01T09:00:00Z");
    await repo.appendOrReplaceGuestResponse(GuestResponse.rsvp({ id: "1", agencyId: "local", invitationId: "inv-1", source: { kind: "guest", guestId: "g-1" }, senderName: "A", attending: true, partySize: 2, message: "", ipHash: "i", createdAt: at }));
    await repo.append(GuestResponse.rsvp({ id: "2", agencyId: "local", invitationId: "inv-1", source: { kind: "anonymous" }, senderName: "Khách lạ", attending: true, partySize: 1, message: "", ipHash: "i2", createdAt: at }));
    await repo.append(GuestResponse.rsvp({ id: "3", agencyId: "local", invitationId: "inv-1", source: { kind: "anonymous" }, senderName: "B", attending: false, partySize: 0, message: "", ipHash: "i3", createdAt: at }));
    await repo.append(GuestResponse.wish({ id: "4", agencyId: "local", invitationId: "inv-1", source: { kind: "guest", guestId: "g-1" }, senderName: "A", message: "chúc", ipHash: "i", createdAt: at }));
    const approvedWish = GuestResponse.wish({ id: "5", agencyId: "local", invitationId: "inv-1", source: { kind: "guest", guestId: "g-2" }, senderName: "C", message: "chúc 2", ipHash: "i4", createdAt: at });
    approvedWish.approve();
    await repo.append(approvedWish);
    await store.recount("inv-1");
    const s = await store.get("inv-1");
    expect(s).toEqual({ rsvpYes: 2, rsvpNo: 1, wishes: 1 });
  });
});

describe("InMemoryRateLimiter", () => {
  it("cho đến limit rồi chặn trong window", async () => {
    const clock = new FixedClock(new Date("2026-04-01T09:00:00Z"));
    const limiter = new InMemoryRateLimiter(clock);
    expect(await limiter.allow("ip1", 2, 60_000)).toBe(true);
    expect(await limiter.allow("ip1", 2, 60_000)).toBe(true);
    expect(await limiter.allow("ip1", 2, 60_000)).toBe(false);
    expect(await limiter.exhausted("ip1", 2, 60_000)).toBe(true);
    expect(await limiter.exhausted("ip2", 2, 60_000)).toBe(false);
    clock.setTo(new Date("2026-04-01T09:02:00Z"));
    expect(await limiter.allow("ip1", 2, 60_000)).toBe(true);
  });
});

describe("Doubles nhỏ", () => {
  it("StaticLicenseVerifier trả status cố định", async () => {
    expect(await new StaticLicenseVerifier("lapsed").status()).toBe("lapsed");
  });

  it("AdminUser + AgencyProfile in-memory roundtrip", async () => {
    const users = new InMemoryAdminUserRepository();
    await users.save({ id: "u-1", email: "a@b.c", passwordHash: "h" });
    expect((await users.findByEmail("a@b.c"))?.id).toBe("u-1");
    expect(await users.findByEmail("x@y.z")).toBeNull();

    const profiles = new InMemoryAgencyProfileRepository("local");
    expect((await profiles.get()).agencyId).toBe("local");
  });
});
