import { describe, expect, it } from "vitest";
import { NotFoundError, PolicyBlockedError } from "../invitation/errors";
import { ContentError } from "../shared-kernel/content.schema";
import { ValidationError } from "../media/use-cases";
import { InMemoryRateLimiter } from "../shared/rate-limiter";
import {
  FixedClock,
  InMemoryContactLeadsRepository,
  InMemoryInvitationRepository,
  InMemorySitePageRepository,
  makeSequentialIdFactory,
  StaticLicenseVerifier,
} from "../testing/in-memory";
import { fullContent, invitationRow, publishedRow } from "../testing/fixtures";
import { leadConsent } from "./lead";
import { LeadRateLimitError, SaveSitePage, SubmitContactLead } from "./use-cases";

const clock = new FixedClock(new Date("2026-04-01T09:00:00Z"));

describe("Site đại lý & Contact leads", () => {
  it("SaveSitePage hợp lệ → lưu & đọc lại đúng", async () => {
    const repo = new InMemorySitePageRepository();
    const uc = new SaveSitePage({
      repo,
      license: new StaticLicenseVerifier("active"),
      clock,
    });
    await uc.execute({
      agencyId: "local",
      pageKey: "home",
      content: {
        heroTitle: "Studio Ánh Dương",
        heroSubtitle: "Thiệp cưới chuyên nghiệp",
        sections: [{ heading: "Ưu điểm", body: "Nhanh và đẹp" }],
      },
    });
    const saved = await repo.get("local", "home");
    expect(saved?.heroTitle).toBe("Studio Ánh Dương");
  });

  it("SaveSitePage bỏ mục trống, chặn quá bốn mục hoặc thiếu tiêu đề", async () => {
    const repo = new InMemorySitePageRepository();
    const uc = new SaveSitePage({ repo, license: new StaticLicenseVerifier("active"), clock });
    const save = (heroTitle: string, sections: unknown[]) => uc.execute({ agencyId: "local", pageKey: "home", content: { heroTitle, heroSubtitle: "", sections } });
    const sec = { heading: "A", body: "" };
    expect((await save("Studio", [sec, { heading: " ", body: "" }])).sections).toEqual([sec]);
    await expect(save("Studio", Array(5).fill(sec))).rejects.toThrow(ContentError);
    await expect(save("  ", [])).rejects.toThrow(ContentError);
    expect((await repo.get("local", "home"))?.sections).toEqual([sec]);
  });

  it("SaveSitePage khi lapsed → PolicyBlockedError", async () => {
    const repo = new InMemorySitePageRepository();
    const uc = new SaveSitePage({
      repo,
      license: new StaticLicenseVerifier("lapsed"),
      clock,
    });
    await expect(
      uc.execute({
        agencyId: "local",
        pageKey: "home",
        content: { heroTitle: "X", heroSubtitle: "", sections: [] },
      }),
    ).rejects.toThrow(PolicyBlockedError);
  });
});

const lead = { agencyId: "local", studio: "An Nhiên", name: " Nguyễn Lan ", phone: "0912 345 678", agreed: true, ipHash: "ip-1" };

function leadDesk(invitation = publishedRow()) {
  const leads = new InMemoryContactLeadsRepository();
  const invitations = new InMemoryInvitationRepository();
  const submit = new SubmitContactLead({ leads, invitations, limiter: new InMemoryRateLimiter(clock), clock, makeId: makeSequentialIdFactory() });
  return { leads, submit, ready: invitations.create(invitation), slug: invitation.slug };
}

describe("Khách hỏi", () => {
  it("từ website: lưu mẫu đã chọn, câu đồng ý và giờ đồng ý", async () => {
    const { leads, submit } = leadDesk();
    await submit.execute({ ...lead, message: "Cưới tháng 6", templateId: "cham" });
    expect(await leads.list("local")).toEqual([
      {
        id: expect.any(String),
        agencyId: "local",
        name: "Nguyễn Lan",
        phone: "0912 345 678",
        message: "Cưới tháng 6",
        templateId: "cham",
        sourceInvitationId: null,
        consentText: leadConsent("An Nhiên"),
        consentAt: clock.now(),
        createdAt: clock.now(),
      },
    ]);
    expect(leadConsent("An Nhiên")).toContain("An Nhiên lưu tên, số điện thoại");
  });

  it("từ thiệp: ghi đúng thiệp nguồn", async () => {
    const { leads, submit, ready, slug } = leadDesk();
    await ready;
    await submit.execute({ ...lead, slug });
    expect(leads.items[0]!.sourceInvitationId).toBe("inv-1");
  });

  it("chưa đồng ý, thiếu tên hoặc sai số thì không ghi", async () => {
    const { leads, submit } = leadDesk();
    for (const bad of [{ agreed: false }, { name: " " }, { name: "a".repeat(81) }, { phone: "" }, { phone: "12345678" }, { phone: "abcdefghij" }, { phone: "09123456789012" }]) {
      await expect(submit.execute({ ...lead, ...bad })).rejects.toThrow(ValidationError);
    }
    expect(leads.items).toHaveLength(0);
  });

  it("nhận các cách viết số điện thoại thường gặp", async () => {
    for (const phone of ["0912345678", "0912.345.678", "+84 912 345 678", "84912345678", "(024) 3825-1234"]) {
      const { leads, submit } = leadDesk();
      await submit.execute({ ...lead, phone });
      expect(leads.items).toHaveLength(1);
    }
  });

  it("thiệp chưa xuất bản, tắt tên studio hoặc không có thật thì từ chối", async () => {
    const hidden = fullContent();
    hidden.show.studio = false;
    for (const invitation of [invitationRow(), publishedRow(hidden)]) {
      const { leads, submit, ready, slug } = leadDesk(invitation);
      await ready;
      await expect(submit.execute({ ...lead, slug })).rejects.toThrow(NotFoundError);
      expect(leads.items).toHaveLength(0);
    }
    await expect(leadDesk().submit.execute({ ...lead, slug: "khong-co" })).rejects.toThrow(NotFoundError);
  });

  it("gửi quá 5 lần thì chặn, nhập sai không bị tính", async () => {
    const { submit } = leadDesk();
    for (let i = 0; i < 8; i++) await expect(submit.execute({ ...lead, phone: "1" })).rejects.toThrow(ValidationError);
    for (let i = 0; i < 5; i++) await submit.execute(lead);
    await expect(submit.execute(lead)).rejects.toThrow(LeadRateLimitError);
  });
});
