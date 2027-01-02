import type { AgencyId } from "../shared-kernel/ids";
import type { InvitationConfig } from "../shared-kernel/template-config.schema";
import { getTemplateDef } from "../shared-kernel/template-registry";
import { UnknownTemplateError } from "../agency/entities";
import type { Clock, IdFactory } from "../shared/ports";
import { AccessPolicy, assertAdminWrite } from "../licensing/policy";
import type { LicenseVerifier } from "../licensing/ports";
import { Couple, Invitation } from "./entities";
import type { InvitationRepository } from "./ports";
import { NotFoundError, PolicyBlockedError, SlugTakenError } from "./errors";
import { Slug, WeddingDate } from "./value-objects";

export { NotFoundError, PolicyBlockedError, SlugTakenError };

export class CreateInvitation {
  constructor(
    private readonly deps: { repo: InvitationRepository; makeId: IdFactory; license: LicenseVerifier; clock: Clock },
  ) {}

  async execute(input: {
    agencyId: AgencyId;
    brideName: string;
    groomName: string;
    weddingDateIso: string;
    templateId: string;
    slugRaw: string;
    defaultConfig: InvitationConfig;
  }): Promise<{ invitationId: string }> {
    await assertAdminWrite(this.deps.license, this.deps.clock);
    if (getTemplateDef(input.templateId) === null) {
      throw new UnknownTemplateError(input.templateId);
    }
    const slug = Slug.from(input.slugRaw);
    if (await this.deps.repo.slugExists(slug.toString(), input.agencyId)) {
      throw new SlugTakenError(slug.toString());
    }
    const invitationId = this.deps.makeId();
    const invitation = Invitation.create({
      id: invitationId,
      agencyId: input.agencyId,
      couple: new Couple({
        id: this.deps.makeId(),
        agencyId: input.agencyId,
        brideName: input.brideName.trim(),
        groomName: input.groomName.trim(),
        weddingDate: WeddingDate.from(input.weddingDateIso),
      }),
      slug,
      templateId: input.templateId,
      config: input.defaultConfig,
    });
    await this.deps.repo.save(invitation);
    return { invitationId };
  }
}

export class PublishInvitation {
  constructor(private readonly deps: { repo: InvitationRepository; clock: Clock; license: LicenseVerifier }) {}

  async execute(input: { invitationId: string; agencyId: AgencyId }): Promise<void> {
    await assertAdminWrite(this.deps.license, this.deps.clock);
    const invitation = await this.deps.repo.byId(input.invitationId, input.agencyId);
    if (!invitation) {
      throw new NotFoundError("Không tìm thấy thiệp");
    }
    invitation.publish(this.deps.clock);
    await this.deps.repo.save(invitation);
  }
}

export class GetPublicInvitation {
  constructor(private readonly deps: { repo: InvitationRepository; license: LicenseVerifier; clock: Clock }) {}

  async execute(input: {
    slug: string;
    agencyId: AgencyId;
  }): Promise<{ invitation: Invitation; decision: ReturnType<typeof AccessPolicy.decide> } | null> {
    const invitation = await this.deps.repo.bySlug(input.slug, input.agencyId);
    if (!invitation || invitation.status !== "published") {
      return null;
    }
    const status = await this.deps.license.status();
    const decision = AccessPolicy.decide(status, this.deps.clock.now(), invitation.lastLiveWedding());
    return { invitation, decision };
  }
}
