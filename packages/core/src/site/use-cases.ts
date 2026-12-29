import type { AgencyId } from "../shared-kernel/ids";
import {
  parseSitePageContent,
  type SitePageContent,
  type SitePageKey,
} from "../shared-kernel/site-page.schema";
import type { Clock, IdFactory } from "../shared/ports";
import type { RateLimiter } from "../shared/rate-limiter";
import { assertAdminWrite } from "../licensing/policy";
import { ValidationError } from "../media/use-cases";
import type { ContactLead, ContactLeadsRepository, SitePageRepository } from "./ports";

export class LeadRateLimitError extends Error {
  constructor(message = "Bạn gửi quá nhiều yêu cầu, vui lòng thử lại sau ít phút.") {
    super(message);
    this.name = "LeadRateLimitError";
  }
}

export class SaveSitePage {
  constructor(
    private readonly deps: {
      repo: SitePageRepository;
      license: Parameters<typeof assertAdminWrite>[0];
      clock: Clock;
    },
  ) {}

  async execute(input: {
    agencyId: AgencyId;
    pageKey: SitePageKey;
    content: unknown;
  }): Promise<SitePageContent> {
    await assertAdminWrite(this.deps.license, this.deps.clock);
    const parsed = parseSitePageContent(input.content);
    await this.deps.repo.save(input.agencyId, input.pageKey, parsed);
    return parsed;
  }
}

export class SubmitContactLead {
  constructor(
    private readonly deps: {
      leads: ContactLeadsRepository;
      limiter: RateLimiter;
      clock: Clock;
      makeId: IdFactory;
    },
  ) {}

  async execute(input: {
    agencyId: AgencyId;
    name: string;
    phone: string;
    message?: string;
    ipHash: string;
  }): Promise<ContactLead> {
    const allowed = await this.deps.limiter.allow(`lead:${input.ipHash}`, 5, 10 * 60 * 1000);
    if (!allowed) {
      throw new LeadRateLimitError();
    }
    const name = input.name.trim();
    const phone = input.phone.trim();
    const message = (input.message ?? "").trim();
    if (name.length === 0) {
      throw new ValidationError("Vui lòng nhập họ tên");
    }
    if (phone.length < 8) {
      throw new ValidationError("Vui lòng nhập số điện thoại hợp lệ");
    }
    const lead: ContactLead = {
      id: this.deps.makeId(),
      agencyId: input.agencyId,
      name,
      phone,
      message,
      createdAt: this.deps.clock.now(),
    };
    await this.deps.leads.append(lead);
    return lead;
  }
}

export class ListContactLeads {
  constructor(private readonly deps: { leads: ContactLeadsRepository }) {}

  async execute(input: { agencyId: AgencyId }): Promise<ContactLead[]> {
    return this.deps.leads.list(input.agencyId);
  }
}
