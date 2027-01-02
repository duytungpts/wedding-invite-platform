import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "@web/db/schema";
import {
  AgencyProfile,
  BrandTokens,
  GuestResponse,
  NEUTRAL,
} from "@wedding/core";
import { fullContent, invitationRow, publishedRow } from "@wedding/core/testing";
import { DrizzleBoard } from "@web/adapters/drizzle-board";
import { DrizzleGuestRepository } from "@web/adapters/drizzle-guest-repository";
import { DrizzleLicenseSnapshotStore } from "@web/adapters/drizzle-license-snapshot-store";
import { DrizzleMediaIndex } from "@web/adapters/drizzle-media-index";
import { DrizzleAdminUserRepository } from "@web/adapters/drizzle-admin-user-repository";
import { DrizzleAgencyProfileRepository } from "@web/adapters/drizzle-agency-profile-repository";
import { DrizzleGuestResponseRepository } from "@web/adapters/drizzle-guest-response-repository";
import { DrizzleInvitationRepository } from "@web/adapters/drizzle-invitation-repository";
import { DrizzleContactLeadsRepository } from "@web/adapters/drizzle-contact-leads-repository";
import { DrizzleReportStore } from "@web/adapters/drizzle-report-store";
import { DrizzleSummaryStore } from "@web/adapters/drizzle-summary-store";
import { DrizzleViewStore } from "@web/adapters/drizzle-view-store";
import { TEST_DATABASE_URL, contractDescribe } from "./helpers";

contractDescribe("Drizzle repositories (contract)", () => {
  const sqlClient = postgres(TEST_DATABASE_URL, { prepare: false });
  const db = drizzle(sqlClient, { schema });
  const repo = new DrizzleInvitationRepository(db);

  beforeEach(async () => {
    await sqlClient`truncate table agency_profile, admin_users, invitations, guests, guest_responses, view_events, invitation_summary, site_pages, media_assets, entitlement_snapshot, contact_leads restart identity cascade`;
  });

  afterAll(async () => {
    await sqlClient.end();
  });

  it("thiệp ghi rồi đọc lại nguyên vẹn, tách theo đại lý", async () => {
    const inv = publishedRow();
    await repo.create(inv);
    expect(await repo.bySlug(inv.slug, "local")).toEqual(inv);
    expect(await repo.byId("inv-1", "local")).toEqual(inv);
    expect(await repo.byId("inv-1", "khac")).toBeNull();
    expect(await repo.slugExists("khac", "local")).toBe(false);
    expect((await repo.listForAdmin("local"))[0]).toEqual({ id: "inv-1", slug: inv.slug, coupleNames: "Thu Hà và Đức Minh", status: "published", weddingDate: "2027-03-20" });
  });

  it("hai người lưu nháp cùng lúc thì chỉ một người thắng", async () => {
    await repo.create(invitationRow());
    const save = (message: string) => repo.saveDraft({ id: "inv-1", agencyId: "local", baseRevision: 1, templateKey: "khoi-mau@1", draft: fullContent({ message }) });
    expect((await Promise.all([save("A"), save("B")])).sort()).toEqual([2, null]);
  });

  it("xuất bản đúng lần lưu, sửa nháp sau đó không đổi bản khách thấy", async () => {
    await repo.create(invitationRow());
    const card = { content: fullContent(), templateKey: "khoi-mau@1", colors: NEUTRAL, revision: 1 };
    const at = new Date("2027-01-01T00:00:00Z");
    expect(await repo.publish({ id: "inv-1", agencyId: "local", card: { ...card, revision: 9 }, at })).toBe(false);
    expect(await repo.publish({ id: "inv-1", agencyId: "local", card, at })).toBe(true);
    await repo.saveDraft({ id: "inv-1", agencyId: "local", baseRevision: 1, templateKey: "khoi-mau@1", draft: fullContent({ message: "Mới" }) });
    const inv = await repo.byId("inv-1", "local");
    expect([inv?.revision, inv?.draft.message, inv?.published]).toEqual([2, "Mới", card]);
  });

  it("link xem thử tìm đúng thiệp", async () => {
    await repo.create(invitationRow());
    const review = { token: "a".repeat(24), expiresAt: new Date("2027-02-01T00:00:00Z") };
    await repo.setReview("inv-1", "local", review);
    expect((await repo.byReviewToken(review.token, "local"))?.review).toEqual(review);
    expect(await repo.byReviewToken(review.token, "khac")).toBeNull();
  });

  it("khách: giữ thứ tự nhập, giờ mở chỉ ghi lần đầu", async () => {
    const guests = new DrizzleGuestRepository(db);
    const g = (n: number) => ({ id: `g-${n}`, invitationId: "inv-1", name: `Khách ${n}`, key: `ma-${n}`, firstOpenedAt: null });
    await guests.add("local", [g(2), g(1)]);
    const first = new Date("2027-01-02T00:00:00Z");
    await guests.markOpened("g-1", first);
    await guests.markOpened("g-1", new Date("2027-01-03T00:00:00Z"));
    expect((await guests.list("inv-1")).map((x) => x.id)).toEqual(["g-2", "g-1"]);
    expect((await guests.byKey("inv-1", "ma-1"))?.firstOpenedAt).toEqual(first);
    expect(await guests.byKey("inv-khac", "ma-1")).toBeNull();
  });

  it("danh mục ảnh và quyền dùng đã lưu", async () => {
    const index = new DrizzleMediaIndex(db);
    const asset = { id: "a1", agencyId: "local", invitationId: "inv-1", width: 900, height: 1200, bytes: 500, variants: [{ key: "x-900.webp", width: 900 }], palette: NEUTRAL, createdAt: new Date("2027-01-01T00:00:00Z") };
    await index.insert(asset);
    await index.insert({ ...asset, id: "a2", bytes: 700 });
    expect(await index.totalBytes()).toBe(1200);
    expect(await index.remove("inv-khac", "a1")).toBeNull();
    expect(await index.remove("inv-1", "a1")).toEqual(asset);
    expect((await index.list("inv-1")).map((a) => a.id)).toEqual(["a2"]);

    const store = new DrizzleLicenseSnapshotStore(db, "local");
    expect(await store.get()).toBeNull();
    const snapshot = { status: "active" as const, expiresAt: null, verifiedAt: new Date("2027-01-01T00:00:00Z"), plan: "pro", quotaGb: 15, templates: ["khoi-mau", "mot-net"], owned: { "mot-net": "bought" as const } };
    await store.save(snapshot);
    await store.save({ ...snapshot, status: "lapsed" });
    expect(await store.get()).toMatchObject({ ...snapshot, status: "lapsed" });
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

  it("danh sách thiệp đếm đúng khách, trả lời và lời chúc của từng thiệp", async () => {
    await repo.create({ ...publishedRow(), revision: 2 });
    await repo.create({ ...invitationRow(), id: "inv-2", slug: "thiep-hai" });
    await repo.create({ ...invitationRow(), id: "inv-3", slug: "thiep-ba", agencyId: "khac" });
    await new DrizzleMediaIndex(db).insert({ id: "bia", agencyId: "local", invitationId: "inv-1", width: 900, height: 1200, bytes: 1, variants: [{ key: "bia-900.webp", width: 900 }], palette: NEUTRAL, createdAt: new Date() });
    await new DrizzleGuestRepository(db).add("local", [1, 2, 3].map((n) => ({ id: `g-${n}`, invitationId: "inv-1", name: `Khách ${n}`, key: `ma-${n}`, firstOpenedAt: null })));
    const replies = new DrizzleGuestResponseRepository(db);
    const base = { agencyId: "local", invitationId: "inv-1", ipHash: "ip", createdAt: new Date("2027-01-02T00:00:00Z") };
    const guest = { kind: "guest" as const, guestId: "g-1" };
    await replies.appendOrReplaceGuestResponse(GuestResponse.rsvp({ ...base, id: "r-1", source: guest, senderName: "Khách 1", attending: true, partySize: 2, message: "" }));
    await replies.appendOrReplaceGuestResponse(GuestResponse.rsvp({ ...base, id: "r-2", source: { kind: "anonymous" }, senderName: "Cô Ba", attending: true, partySize: 3, message: "" }));
    await replies.appendOrReplaceGuestResponse(GuestResponse.rsvp({ ...base, id: "r-3", source: { kind: "anonymous" }, senderName: "Chú Tư", attending: false, partySize: 0, message: "" }));
    await replies.append(GuestResponse.wish({ ...base, id: "w-1", source: guest, senderName: "Khách 1", message: "Chúc mừng!" }));

    const cards = await new DrizzleBoard(db).cards("local");
    expect(cards.map((c) => c.id).sort()).toEqual(["inv-1", "inv-2"]);
    expect(cards.find((c) => c.id === "inv-1")).toMatchObject({ cover: "/media/bia-900.webp", published: true, edited: true, guests: 3, replied: 1, replies: 3, people: 5, wishesWaiting: 1 });
    expect(cards.find((c) => c.id === "inv-2")).toMatchObject({ published: false, edited: false, guests: 0, replied: 0, replies: 0, people: 0, wishesWaiting: 0 });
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
      hiddenTemplates: [],
      domain: null,
      contact: { phone: "0981 234 567", zalo: "", address: "25 Trần Phú", facebook: "" },
    }));
    const loaded = await profiles.get();
    expect(loaded.name).toBe("Studio Hoàng Kim");
    expect(loaded.brand.primary).toBe("#a63d5f");
    expect(loaded.contact).toEqual({ phone: "0981 234 567", zalo: "", address: "25 Trần Phú", facebook: "" });

    await Promise.all(["a", "b", "a"].map((id) => profiles.setTemplateHidden(id, true)));
    await profiles.save(loaded);
    expect([...(await profiles.get()).hiddenTemplates].sort()).toEqual(["a", "b"]);
    await profiles.setTemplateHidden("a", false);
    expect((await profiles.get()).hiddenTemplates).toEqual(["b"]);
  });

  it("chỉ cặp đôi đã đồng ý mới hiện trên website", async () => {
    await repo.create(publishedRow());
    expect(await repo.listShowcase("local")).toEqual([]);
    await repo.setShowcase("inv-1", "khac", true);
    expect(await repo.listShowcase("local")).toEqual([]);
    await repo.setShowcase("inv-1", "local", true);
    expect(await repo.listShowcase("local")).toEqual([{ id: "inv-1", coupleNames: "Thu Hà và Đức Minh", weddingDate: "2027-03-20", coverAssetId: "bia" }]);
  });

  it("khách hỏi ghi rồi đọc lại đủ nguồn và sự đồng ý, mới trước", async () => {
    const leads = new DrizzleContactLeadsRepository(db);
    const at = new Date("2027-01-05T00:00:00Z");
    const web = { id: "l-1", agencyId: "local", name: "Lan", phone: "0912345678", message: "", templateId: "cham", sourceInvitationId: null, consentText: "Tôi đồng ý", consentAt: at, createdAt: at };
    const card = { ...web, id: "l-2", templateId: null, sourceInvitationId: "inv-1", createdAt: new Date("2027-01-06T00:00:00Z") };
    await leads.append(web);
    await leads.append(card);
    await leads.append({ ...web, id: "l-3", agencyId: "khac" });
    expect(await leads.list("local")).toEqual([card, web]);
  });

  it("báo cáo: 23h59 cuối tháng và 0h00 đầu tháng sau nằm đúng tháng, cập nhật lại không tính thêm (AC27)", async () => {
    const LAST = new Date("2027-01-31T16:59:59Z");
    const FIRST = new Date("2027-01-31T17:00:00Z");
    const card = (revision: number) => ({ content: fullContent(), templateKey: "khoi-mau@1", colors: NEUTRAL, revision });
    await repo.create(invitationRow());
    await repo.create(invitationRow({ id: "inv-2", slug: "khac-ab12" }));
    await repo.create(invitationRow({ id: "inv-nhap", slug: "nhap-ab12" }));
    await repo.publish({ id: "inv-1", agencyId: "local", card: card(1), at: LAST });
    await repo.publish({ id: "inv-1", agencyId: "local", card: card(1), at: FIRST });
    await repo.publish({ id: "inv-2", agencyId: "local", card: card(1), at: FIRST });

    const views = new DrizzleViewStore(db);
    for (const day of ["2027-01-31", "2027-01-31", "2027-02-01"]) await views.incrementDay("local", "inv-1", day);
    await views.incrementDay("khac", "inv-1", "2027-01-31");
    const responses = new DrizzleGuestResponseRepository(db);
    const base = { agencyId: "local", invitationId: "inv-1", source: { kind: "anonymous" as const }, senderName: "Lan", message: "", ipHash: "ip" };
    await responses.append(GuestResponse.rsvp({ ...base, id: "a", attending: true, partySize: 1, createdAt: LAST }));
    await responses.append(GuestResponse.rsvp({ ...base, id: "b", attending: false, partySize: 0, createdAt: FIRST }));
    await responses.append(GuestResponse.wish({ ...base, id: "c", createdAt: LAST }));
    const leads = new DrizzleContactLeadsRepository(db);
    const lead = { agencyId: "local", name: "Lan", phone: "0912345678", message: "", templateId: null, consentText: null, consentAt: null };
    await leads.append({ ...lead, id: "l-1", sourceInvitationId: null, createdAt: LAST });
    await leads.append({ ...lead, id: "l-2", sourceInvitationId: "inv-1", createdAt: FIRST });
    await leads.append({ ...lead, id: "l-3", sourceInvitationId: "inv-1", createdAt: FIRST });

    const names = { coupleNames: "Thu Hà và Đức Minh" };
    const reports = new DrizzleReportStore(db);
    expect(await reports.month("local", "2027-01")).toEqual({
      cards: [{ invitationId: "inv-1", ...names, published: true, views: 2, replies: 1 }],
      leads: { website: 1, card: 0 },
    });
    expect(await reports.month("local", "2027-02")).toEqual({
      cards: [
        { invitationId: "inv-1", ...names, published: false, views: 1, replies: 1 },
        { invitationId: "inv-2", ...names, published: true, views: 0, replies: 0 },
      ],
      leads: { website: 0, card: 2 },
    });
    expect(await reports.month("local", "2027-03")).toEqual({ cards: [], leads: { website: 0, card: 0 } });
  });
});
