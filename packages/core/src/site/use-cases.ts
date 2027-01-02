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
import { NotFoundError } from "../invitation/errors";
import type { InvitationRepository } from "../invitation/ports";
import { leadConsent, leadProblem } from "./lead";
import type { ContactLeadsRepository, SitePageRepository } from "./ports";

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
      invitations: Pick<InvitationRepository, "bySlug">;
      limiter: RateLimiter;
      clock: Clock;
      makeId: IdFactory;
    },
  ) {}

  /** Có `slug` thì khách đến từ thiệp đó, không có thì đến từ website. */
  async execute(input: {
    agencyId: AgencyId;
    studio: string;
    name: string;
    phone: string;
    agreed: boolean;
    message?: string;
    templateId?: string | null;
    slug?: string;
    ipHash: string;
  }): Promise<void> {
    const problem = leadProblem(input);
    if (problem) throw new ValidationError(problem.message);
    if (!(await this.deps.limiter.allow(`lead:${input.ipHash}`, 5, 10 * 60 * 1000))) throw new LeadRateLimitError();
    const source = input.slug === undefined ? null : await this.deps.invitations.bySlug(input.slug, input.agencyId);
    // Thiệp tắt tên studio thì không có mục để lại liên hệ
    if (input.slug !== undefined && !source?.published?.content.show.studio) throw new NotFoundError("Không tìm thấy thiệp");
    const now = this.deps.clock.now();
    await this.deps.leads.append({
      id: this.deps.makeId(),
      agencyId: input.agencyId,
      name: input.name.trim(),
      phone: input.phone.trim(),
      message: (input.message ?? "").trim().slice(0, 1000),
      templateId: input.templateId ?? null,
      sourceInvitationId: source?.id ?? null,
      consentText: leadConsent(input.studio),
      consentAt: now,
      createdAt: now,
    });
  }
}
