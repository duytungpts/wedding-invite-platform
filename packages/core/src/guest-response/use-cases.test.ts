import { describe, expect, it } from "vitest";
import { Couple, Guest, Invitation } from "../invitation/entities";
import { EventInfo, Slug, WeddingDate } from "../invitation/value-objects";
import { NotFoundError, PolicyBlockedError } from "../invitation/errors";
import { RateLimitError, RecordView, SubmitRsvp, SubmitWish } from "./use-cases";
import {
  FixedClock,
  InMemoryGuestResponseRepository,
  InMemoryInvitationRepository,
  InMemoryRateLimiter,
  InMemorySummaryStore,
  InMemoryViewStore,
  makeSequentialIdFactory,
  StaticLicenseVerifier,
} from "../testing/in-memory";
import { signGuestLink } from "../shared-kernel/tokens";
import type { InvitationConfig } from "../shared-kernel/template-config.schema";

const clock = new FixedClock(new Date("2026-04-01T09:00:00Z"));
const config: InvitationConfig = {
  theme: { primary: "#a63d5f", secondary: "#111111", fontTitle: "T", fontBody: "B" },
  musicKey: null,
  sections: [{ kind: "hero", title: "", subtitle: "", coverImage: "https://example.com/c.jpg" }],
};

const GUEST_SECRET = "guest-secret";

async function seedPublished(weddingIso = "2026-05-18T08:00:00Z") {
  const repo = new InMemoryInvitationRepository();
  const inv = Invitation.create({
    id: "inv-1",
    agencyId: "local",
    couple: new Couple({ id: "c-1", agencyId: "local", brideName: "Hương", groomName: "Minh", weddingDate: WeddingDate.from("2026-05-18") }),
    slug: Slug.from("minh-huong"),
    templateId: "classic",
    config,
  });
  inv.replaceEvents([EventInfo.from("Lễ Vu Quy", weddingIso, "Nhà trai")]);
  inv.publish({ now: () => new Date("2026-01-05T00:00:00Z") });
  await repo.save(inv);
  return repo;
}

function makeDeps(repo = new InMemoryInvitationRepository(), license = new StaticLicenseVerifier("active")) {
  const responses = new InMemoryGuestResponseRepository();
  const summary = new InMemorySummaryStore(responses);
  const deps = {
    responses,
    invitations: repo,
    limiter: new InMemoryRateLimiter(clock),
    summary,
    clock,
    makeId: makeSequentialIdFactory(),
    guestSecret: GUEST_SECRET,
    license,
  };
  return { deps, responses, summary };
}

describe("SubmitRsvp", () => {
  it("guest gửi 2 lần → latest-wins, summary đếm 1 (Review Focus 1)", async () => {
    const repo = await seedPublished();
    const { deps, responses, summary } = makeDeps(repo);
    const token = signGuestLink(GUEST_SECRET, { invitationId: "inv-1", guestId: "g-1", name: "Bác Hùng" });
    const uc = new SubmitRsvp(deps);
    await uc.execute({ slug: "minh-huong", agencyId: "local", guestToken: token, senderName: "Bác Hùng", attending: true, partySize: 2, ipHash: "ip1" });
    await uc.execute({ slug: "minh-huong", agencyId: "local", guestToken: token, senderName: "Bác Hùng", attending: false, partySize: 0, ipHash: "ip1" });
    const rows = await responses.listByInvitation("inv-1");
    expect(rows).toHaveLength(1);
    expect(rows[0]?.attending).toBe(false);
    await summary.recount("inv-1");
    expect(await summary.get("inv-1")).toEqual({ rsvpYes: 0, rsvpNo: 1, wishes: 0 });
  });

  it("anonymous gửi 2 lần → 2 hàng nhãn khách lạ", async () => {
    const repo = await seedPublished();
    const { deps, responses } = makeDeps(repo);
    const uc = new SubmitRsvp(deps);
    await uc.execute({ slug: "minh-huong", agencyId: "local", guestToken: null, senderName: "Khách lạ", attending: true, partySize: 1, ipHash: "ip2" });
    await uc.execute({ slug: "minh-huong", agencyId: "local", guestToken: null, senderName: "Khách lạ 2", attending: true, partySize: 1, ipHash: "ip3" });
    const rows = await responses.listByInvitation("inv-1");
    expect(rows).toHaveLength(2);
    expect(rows.every((r) => r.source.kind === "anonymous")).toBe(true);
  });

  it("token giả mạo → xử lý như anonymous, không crash (Review Focus 2)", async () => {
    const repo = await seedPublished();
    const { deps, responses } = makeDeps(repo);
    const uc = new SubmitRsvp(deps);
    await uc.execute({ slug: "minh-huong", agencyId: "local", guestToken: "fake.sig", senderName: "Ai đó", attending: true, partySize: 1, ipHash: "ip4" });
    const rows = await responses.listByInvitation("inv-1");
    expect(rows[0]?.source.kind).toBe("anonymous");
  });

  it("burst 6 request/1 phút → lần 6 throw RateLimitError (Review Focus 4)", async () => {
    const repo = await seedPublished();
    const { deps } = makeDeps(repo);
    const uc = new SubmitRsvp(deps);
    for (let i = 0; i < 5; i++) {
      await uc.execute({ slug: "minh-huong", agencyId: "local", guestToken: null, senderName: `Khách ${i}`, attending: true, partySize: 1, ipHash: "same-ip" });
    }
    await expect(
      uc.execute({ slug: "minh-huong", agencyId: "local", guestToken: null, senderName: "Khách 6", attending: true, partySize: 1, ipHash: "same-ip" }),
    ).rejects.toThrow(RateLimitError);
  });

  it("slug không tồn tại → NotFoundError", async () => {
    const { deps } = makeDeps();
    const uc = new SubmitRsvp(deps);
    await expect(
      uc.execute({ slug: "khong-co", agencyId: "local", guestToken: null, senderName: "X", attending: true, partySize: 1, ipHash: "ip" }),
    ).rejects.toThrow(NotFoundError);
  });

  it("lapsed + lễ đã qua cửa sổ +7 ngày → PolicyBlockedError", async () => {
    const repo = await seedPublished("2026-02-01T08:00:00Z");
    const { deps } = makeDeps(repo, new StaticLicenseVerifier("lapsed"));
    const uc = new SubmitRsvp(deps);
    await expect(
      uc.execute({ slug: "minh-huong", agencyId: "local", guestToken: null, senderName: "X", attending: true, partySize: 1, ipHash: "ip" }),
    ).rejects.toThrow(PolicyBlockedError);
  });
});

describe("SubmitWish", () => {
  it("wish vào hàng chờ duyệt, không hiện ngay", async () => {
    const repo = await seedPublished();
    const { deps, responses, summary } = makeDeps(repo);
    const uc = new SubmitWish(deps);
    await uc.execute({ slug: "minh-huong", agencyId: "local", guestToken: null, senderName: "Bác Ba", message: "Trăm năm hạnh phúc!", ipHash: "ip5" });
    const rows = await responses.listByInvitation("inv-1");
    expect(rows[0]?.approved).toBe(false);
    await summary.recount("inv-1");
    expect((await summary.get("inv-1")).wishes).toBe(0);
  });
});

describe("RecordView", () => {
  it("mở 2 lần: firstOpenedAt giữ lần đầu, counter ngày = 2", async () => {
    const repo = await seedPublished();
    const invSeed = (await repo.byId("inv-1", "local"))!;
    invSeed.guests.push(new Guest("g-1", "inv-1", "Bác Hùng", 0));
    const { deps } = makeDeps(repo);
    const viewStore = new InMemoryViewStore();
    const uc = new RecordView({ ...deps, viewStore });
    const token = signGuestLink(GUEST_SECRET, { invitationId: "inv-1", guestId: "g-1", name: "Bác Hùng" });
    await uc.execute({ slug: "minh-huong", agencyId: "local", guestToken: token });
    clock.setTo(new Date("2026-04-02T09:00:00Z"));
    await uc.execute({ slug: "minh-huong", agencyId: "local", guestToken: token });
    const inv = (await repo.byId("inv-1", "local"))!;
    expect(inv.guests.find((g) => g.id === "g-1")?.firstOpenedAt?.toISOString()).toBe("2026-04-01T09:00:00.000Z");
    expect(viewStore.days.get("local::inv-1::2026-04-02")).toBe(1);
    expect(viewStore.days.get("local::inv-1::2026-04-01")).toBe(1);
  });
});
