import { describe, expect, it } from "vitest";
import { PolicyBlockedError } from "../invitation/errors";
import { ValidationError } from "../media/use-cases";
import { InMemoryRateLimiter } from "../shared/rate-limiter";
import {
  FixedClock,
  InMemoryContactLeadsRepository,
  InMemorySitePageRepository,
  makeSequentialIdFactory,
  StaticLicenseVerifier,
} from "../testing/in-memory";
import { LeadRateLimitError, ListContactLeads, SaveSitePage, SubmitContactLead } from "./use-cases";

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

  it("SubmitContactLead hợp lệ → lưu vào repo & ListContactLeads đọc được", async () => {
    const leads = new InMemoryContactLeadsRepository();
    const submit = new SubmitContactLead({
      leads,
      limiter: new InMemoryRateLimiter(clock),
      clock,
      makeId: makeSequentialIdFactory(),
    });
    await submit.execute({
      agencyId: "local",
      name: "Nguyễn Lan",
      phone: "0912345678",
      message: "Tư vấn gói cao cấp",
      ipHash: "ip-1",
    });
    const list = new ListContactLeads({ leads });
    const rows = await list.execute({ agencyId: "local" });
    expect(rows).toHaveLength(1);
    expect(rows[0]!.phone).toBe("0912345678");
  });

  it("SubmitContactLead thiếu số điện thoại → ValidationError", async () => {
    const leads = new InMemoryContactLeadsRepository();
    const submit = new SubmitContactLead({
      leads,
      limiter: new InMemoryRateLimiter(clock),
      clock,
      makeId: makeSequentialIdFactory(),
    });
    await expect(
      submit.execute({
        agencyId: "local",
        name: "Lan",
        phone: "",
        ipHash: "ip-2",
      }),
    ).rejects.toThrow(ValidationError);
  });

  it("SubmitContactLead vượt rate limit → LeadRateLimitError", async () => {
    const leads = new InMemoryContactLeadsRepository();
    const submit = new SubmitContactLead({
      leads,
      limiter: new InMemoryRateLimiter(clock),
      clock,
      makeId: makeSequentialIdFactory(),
    });
    for (let i = 0; i < 5; i++) {
      await submit.execute({ agencyId: "local", name: "A", phone: "0912345678", ipHash: "ip-spam" });
    }
    await expect(
      submit.execute({ agencyId: "local", name: "A", phone: "0912345678", ipHash: "ip-spam" }),
    ).rejects.toThrow(LeadRateLimitError);
  });
});
