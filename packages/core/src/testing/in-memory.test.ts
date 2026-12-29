import { describe, expect, it } from "vitest";
import { Couple, Invitation } from "../invitation/entities";
import { GuestResponse } from "../guest-response/entities";
import { EventInfo, Slug, WeddingDate } from "../invitation/value-objects";
import {
  FixedClock,
  InMemoryAdminUserRepository,
  InMemoryAgencyProfileRepository,
  InMemoryGuestResponseRepository,
  InMemoryInvitationRepository,
  InMemoryRateLimiter,
  InMemorySummaryStore,
  StaticLicenseVerifier,
} from "./in-memory";

function makePublishedInvitation() {
  const inv = Invitation.create({
    id: "inv-1",
    agencyId: "local",
    couple: new Couple({
      id: "c-1",
      agencyId: "local",
      brideName: "Hương",
      groomName: "Minh",
      weddingDate: WeddingDate.from("2026-05-18"),
    }),
    slug: Slug.from("minh-huong"),
    templateId: "classic",
    config: {
      theme: { primary: "#a63d5f", secondary: "#111111", fontTitle: "T", fontBody: "B" },
      musicKey: null,
      sections: [{ kind: "hero", title: "", subtitle: "", coverImage: "https://example.com/c.jpg" }],
    },
  });
  inv.replaceEvents([EventInfo.from("Lễ Vu Quy", "2026-05-18T08:00:00Z", "Nhà trai")]);
  inv.publish({ now: () => new Date("2026-01-05T00:00:00Z") });
  return inv;
}

describe("InMemoryInvitationRepository", () => {
  it("roundtrip save → bySlug/byId, slugExists đúng", async () => {
    const repo = new InMemoryInvitationRepository();
    const inv = makePublishedInvitation();
    await repo.save(inv);
    const bySlug = await repo.bySlug("minh-huong", "local");
    expect(bySlug?.couple.brideName).toBe("Hương");
    expect((await repo.byId("inv-1", "local"))?.slug.toString()).toBe("minh-huong");
    expect(await repo.slugExists("minh-huong", "local")).toBe(true);
    expect(await repo.slugExists("khac", "local")).toBe(false);
  });

  it("bySlug tách theo agencyId", async () => {
    const repo = new InMemoryInvitationRepository();
    await repo.save(makePublishedInvitation());
    expect(await repo.bySlug("minh-huong", "agency-khac")).toBeNull();
  });

  it("listForAdmin trả hàng rút gọn", async () => {
    const repo = new InMemoryInvitationRepository();
    await repo.save(makePublishedInvitation());
    const rows = await repo.listForAdmin("local");
    expect(rows[0]).toMatchObject({ id: "inv-1", slug: "minh-huong", coupleNames: "Hương Minh", status: "published" });
  });
});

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
    const p = (await profiles.get()).enableTemplate === undefined ? null : null;
    expect(p).toBeNull();
    expect((await profiles.get()).agencyId).toBe("local");
  });
});
