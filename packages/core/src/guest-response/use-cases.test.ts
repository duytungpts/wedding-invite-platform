import { describe, expect, it } from "vitest";
import { NotFoundError, PolicyBlockedError } from "../invitation/errors";
import {
  FixedClock, fullContent, InMemoryGuestRepository, InMemoryGuestResponseRepository, InMemoryInvitationRepository, InMemoryRateLimiter,
  InMemorySummaryStore, InMemoryViewStore, invitationRow, makeSequentialIdFactory, publishedRow, StaticLicenseVerifier,
} from "../testing/in-memory";
import { RateLimitError, RecordView, RevealGift, SubmitRsvp, SubmitWish } from "./use-cases";

const SLUG = "thu-ha-duc-minh-ab12";
const HUNG = { id: "g-1", invitationId: "inv-1", name: "Bác Hùng", key: "khoa-hung", firstOpenedAt: null };

async function setup(row = publishedRow(), status: "active" | "lapsed" = "active", at = "2027-03-01T00:00:00Z") {
  const clock = new FixedClock(new Date(at));
  const invitations = new InMemoryInvitationRepository();
  await invitations.create(row);
  const guests = new InMemoryGuestRepository();
  await guests.add("local", [HUNG]);
  const responses = new InMemoryGuestResponseRepository();
  const summary = new InMemorySummaryStore(responses);
  const deps = { responses, invitations, guests, summary, clock, limiter: new InMemoryRateLimiter(clock), makeId: makeSequentialIdFactory(), license: new StaticLicenseVerifier(status) };
  const rsvp = (o: { guestKey?: string | null; attending?: boolean; senderName?: string; partySize?: number; ipHash?: string } = {}) =>
    new SubmitRsvp(deps).execute({ slug: SLUG, agencyId: "local", guestKey: null, senderName: "Khách", attending: true, partySize: 1, ipHash: "ip", ...o });
  return { ...deps, deps, rsvp };
}

describe("xác nhận tham dự", () => {
  it("khách có link riêng đổi ý thì tính lần cuối, dùng đúng tên trong danh sách", async () => {
    const s = await setup();
    await s.rsvp({ guestKey: "khoa-hung", senderName: "Ai đó", partySize: 2 });
    await s.rsvp({ guestKey: "khoa-hung", attending: false, partySize: 0 });
    expect(await s.responses.listByInvitation("inv-1")).toMatchObject([{ senderName: "Bác Hùng", attending: false }]);
    expect(await s.summary.get("inv-1")).toMatchObject({ rsvpYes: 0, rsvpNo: 1 });
  });
  it("link chung ghi từng lần, mã sai coi như link chung", async () => {
    const s = await setup();
    await s.rsvp();
    await s.rsvp({ guestKey: "khong-co" });
    expect((await s.responses.listByInvitation("inv-1")).map((r) => r.source.kind)).toEqual(["anonymous", "anonymous"]);
  });
  it("quá 5 lần mỗi phút thì chặn", async () => {
    const s = await setup();
    for (let i = 0; i < 5; i++) await s.rsvp();
    await expect(s.rsvp()).rejects.toThrow(RateLimitError);
    await s.rsvp({ ipHash: "khac" });
  });
  it("nháp thì không gửi được", async () => {
    await expect((await setup(invitationRow())).rsvp()).rejects.toThrow(NotFoundError);
  });
  it("site hết hạn quá 7 ngày sau lễ thì đóng", async () => {
    await expect((await setup(publishedRow(), "lapsed", "2027-03-28T00:00:00Z")).rsvp()).rejects.toThrow(PolicyBlockedError);
  });
});

it("lời chúc vào hàng chờ duyệt", async () => {
  const s = await setup();
  await new SubmitWish(s.deps).execute({ slug: SLUG, agencyId: "local", guestKey: "khoa-hung", senderName: "", message: "Trăm năm hạnh phúc!", ipHash: "ip" });
  expect(await s.responses.listByInvitation("inv-1")).toMatchObject([{ approved: false, senderName: "Bác Hùng" }]);
  expect((await s.summary.get("inv-1")).wishes).toBe(0);
});

describe("ghi lượt mở", () => {
  it("giữ giờ mở đầu tiên, đếm theo ngày Việt Nam", async () => {
    const s = await setup();
    const viewStore = new InMemoryViewStore();
    const open = async () => new RecordView({ ...s.deps, viewStore }).execute({ invitationId: "inv-1", agencyId: "local", guest: (await s.guests.byKey("inv-1", "khoa-hung"))! });
    s.clock.setTo(new Date("2027-03-01T16:59:00Z"));
    await open();
    s.clock.setTo(new Date("2027-03-01T17:00:00Z"));
    await open();
    expect(s.guests.rows[0]?.firstOpenedAt?.toISOString()).toBe("2027-03-01T16:59:00.000Z");
    expect([...viewStore.days]).toEqual([["local::inv-1::2027-03-01", 1], ["local::inv-1::2027-03-02", 1]]);
  });
  it("khách mở link không làm mất nội dung studio vừa lưu", async () => {
    const s = await setup();
    const opening = await s.invitations.bySlug(SLUG, "local"); // khách đã đọc bản cũ
    await s.invitations.saveDraft({ id: "inv-1", agencyId: "local", baseRevision: 1, templateKey: "khoi-mau@1", draft: fullContent({ message: "Vừa sửa" }) });
    await new RecordView({ ...s.deps, viewStore: new InMemoryViewStore() }).execute({ invitationId: opening!.id, agencyId: "local", guest: HUNG });
    expect(await s.invitations.byId("inv-1", "local")).toMatchObject({ revision: 2, draft: { message: "Vừa sửa" } });
  });
});

it("số tài khoản lấy từ bản đã xuất bản, có giới hạn lượt", async () => {
  const gift = [{ bank: "VCB", number: "012", holder: "HA" }];
  const s = await setup(publishedRow(fullContent({ gift })));
  const reveal = () => new RevealGift(s.deps).execute({ slug: SLUG, agencyId: "local", ipHash: "ip" });
  expect((await reveal()).gift).toEqual(gift);
  for (let i = 0; i < 9; i++) await reveal();
  await expect(reveal()).rejects.toThrow(RateLimitError);
});
