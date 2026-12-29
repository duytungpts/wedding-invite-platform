import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "@web/db/schema";
import {
  AgencyProfile,
  BrandTokens,
  Couple,
  EventInfo,
  GuestResponse,
  Invitation,
  Slug,
  WeddingDate,
} from "@wedding/core";
import { DrizzleAdminUserRepository } from "@web/adapters/drizzle-admin-user-repository";
import { DrizzleAgencyProfileRepository } from "@web/adapters/drizzle-agency-profile-repository";
import { DrizzleGuestResponseRepository } from "@web/adapters/drizzle-guest-response-repository";
import { DrizzleInvitationRepository } from "@web/adapters/drizzle-invitation-repository";
import { DrizzleSummaryStore } from "@web/adapters/drizzle-summary-store";
import { DrizzleViewStore } from "@web/adapters/drizzle-view-store";
import { TEST_DATABASE_URL, contractDescribe } from "./helpers";

contractDescribe("Drizzle repositories (contract)", () => {
  const sqlClient = postgres(TEST_DATABASE_URL, { prepare: false });
  const db = drizzle(sqlClient, { schema });
  const repo = new DrizzleInvitationRepository(db);

  beforeEach(async () => {
    await sqlClient`truncate table agency_profile, admin_users, couples, invitations, guests, guest_responses, view_events, invitation_summary, site_pages, licenses restart identity cascade`;
  });

  afterAll(async () => {
    await sqlClient.end();
  });

  function makePublishedInvitation() {
    const inv = Invitation.create({
      id: "inv-1",
      agencyId: "local",
      couple: new Couple({ id: "c-1", agencyId: "local", brideName: "Hương", groomName: "Minh", weddingDate: WeddingDate.from("2026-05-18") }),
      slug: Slug.from("minh-huong"),
      templateId: "classic",
      config: {
        theme: { primary: "#a63d5f", secondary: "#111111", fontTitle: "T", fontBody: "B" },
        musicKey: null,
        sections: [{ kind: "hero", title: "", subtitle: "", coverImage: "https://example.com/c.jpg" }],
      },
    });
    inv.replaceEvents([EventInfo.from("Lễ Vu Quy", "2026-05-18T08:00:00Z", "Nhà trai"), EventInfo.from("Lễ Tân Hôn", "2026-05-18T11:00:00Z", "Nhà gái")]);
    inv.publish({ now: () => new Date("2026-01-05T00:00:00Z") });
    return inv;
  }

  it("invitation roundtrip: save → bySlug/byId/listForAdmin/slugExists", async () => {
    const inv = makePublishedInvitation();
    inv.addGuests(["Bác Hùng", "Cô Ba"], () => `g-${Math.random().toString(36).slice(2, 8)}`);
    await repo.save(inv);

    const bySlug = await repo.bySlug("minh-huong", "local");
    expect(bySlug).not.toBeNull();
    expect(bySlug?.couple.brideName).toBe("Hương");
    expect(bySlug?.couple.groomName).toBe("Minh");
    expect(bySlug?.status).toBe("published");
    expect(bySlug?.publishedAt?.toISOString()).toBe("2026-01-05T00:00:00.000Z");
    expect(bySlug?.events).toHaveLength(2);
    expect(bySlug?.events[0]?.fields.location).toBe("Nhà trai");
    expect(bySlug?.guests).toHaveLength(2);

    const byId = await repo.byId("inv-1", "local");
    expect(byId?.slug.toString()).toBe("minh-huong");
    expect(await repo.slugExists("minh-huong", "local")).toBe(true);
    expect(await repo.slugExists("khac", "local")).toBe(false);

    const rows = await repo.listForAdmin("local");
    expect(rows[0]).toMatchObject({ id: "inv-1", slug: "minh-huong", coupleNames: "Hương Minh", status: "published", weddingDate: "2026-05-18" });
  });

  it("guest rsvp latest-wins trên PG: 2 lần gửi → 1 row, giá trị mới", async () => {
    const repo2 = new DrizzleGuestResponseRepository(db);
    const store = new DrizzleSummaryStore(db);
    const at = new Date("2026-04-01T09:00:00Z");
    await repo2.appendOrReplaceGuestResponse(GuestResponse.rsvp({ id: "r-1", agencyId: "local", invitationId: "inv-1", source: { kind: "guest", guestId: "g-1" }, senderName: "Bác Hùng", attending: true, partySize: 2, message: "", ipHash: "ip", createdAt: at }));
    await repo2.appendOrReplaceGuestResponse(GuestResponse.rsvp({ id: "r-2", agencyId: "local", invitationId: "inv-1", source: { kind: "guest", guestId: "g-1" }, senderName: "Bác Hùng", attending: false, partySize: 0, message: "", ipHash: "ip", createdAt: at }));
    const rows = await repo2.listByInvitation("inv-1");
    expect(rows).toHaveLength(1);
    expect(rows[0]?.attending).toBe(false);

    await store.recount("inv-1");
    expect(await store.get("inv-1")).toEqual({ rsvpYes: 0, rsvpNo: 1, wishes: 0 });
  });

  it("view store tăng counter theo ngày", async () => {
    const views = new DrizzleViewStore(db);
    await views.incrementDay("local", "inv-1", "2026-04-01");
    await views.incrementDay("local", "inv-1", "2026-04-01");
    await views.incrementDay("local", "inv-1", "2026-04-02");
    const rows = await sqlClient`select * from view_events where invitation_id = 'inv-1' order by day`;
    expect(rows.map((r) => [r.day, r.count])).toEqual([["2026-04-01", 2], ["2026-04-02", 1]]);
  });

  it("admin user: save + findByEmail (không phân biệt hoa thường), thiếu → null", async () => {
    const users = new DrizzleAdminUserRepository(db);
    await users.save({ id: "u-1", email: "Admin@Example.com", passwordHash: "h" });
    expect((await users.findByEmail("admin@example.com"))?.id).toBe("u-1");
    expect(await users.findByEmail("khac@example.com")).toBeNull();
  });

  it("race double-submit cùng guest → 1 row, không nổ 23505 (I4)", async () => {
    const repo2 = new DrizzleGuestResponseRepository(db);
    const at = new Date("2026-04-01T09:00:00Z");
    await Promise.all([
      repo2.appendOrReplaceGuestResponse(GuestResponse.rsvp({ id: "rr-1", agencyId: "local", invitationId: "inv-1", source: { kind: "guest", guestId: "g-race" }, senderName: "Bác Hùng", attending: true, partySize: 2, message: "", ipHash: "ip", createdAt: at })),
      repo2.appendOrReplaceGuestResponse(GuestResponse.rsvp({ id: "rr-2", agencyId: "local", invitationId: "inv-1", source: { kind: "guest", guestId: "g-race" }, senderName: "Bác Hùng", attending: false, partySize: 0, message: "", ipHash: "ip", createdAt: at })),
    ]);
    const rows = (await repo2.listByInvitation("inv-1")).filter((r) => r.source.kind === "guest" && r.source.guestId === "g-race");
    expect(rows).toHaveLength(1);
  });

  it("update() lưu trạng thái approved của wish (duyệt lời chúc)", async () => {
    const repo2 = new DrizzleGuestResponseRepository(db);
    const at = new Date("2026-04-01T09:00:00Z");
    await repo2.append(GuestResponse.wish({ id: "w-1", agencyId: "local", invitationId: "inv-1", source: { kind: "guest", guestId: "g-9" }, senderName: "Bác Ba", message: "Chúc mừng!", ipHash: "ip", createdAt: at }));
    const before = (await repo2.listByInvitation("inv-1")).find((r) => r.id === "w-1");
    expect(before?.approved).toBe(false);
    before?.approve();
    await repo2.update(before!);
    const after = (await repo2.listByInvitation("inv-1")).find((r) => r.id === "w-1");
    expect(after?.approved).toBe(true);
  });

  it("agency profile roundtrip (brand 2 cột ↔ BrandTokens)", async () => {
    const profiles = new DrizzleAgencyProfileRepository(db, "local");
    await profiles.save(AgencyProfile.from({
      agencyId: "local",
      name: "Studio Hoàng Kim",
      logoKey: null,
      brand: BrandTokens.from("#a63d5f", "#3d2b2e"),
      enabledTemplates: ["classic", "korea"],
      domain: null,
    }));
    const loaded = await profiles.get();
    expect(loaded.name).toBe("Studio Hoàng Kim");
    expect(loaded.brand.primary).toBe("#a63d5f");
    expect(loaded.enabledTemplates).toEqual(["classic", "korea"]);
  });
});
