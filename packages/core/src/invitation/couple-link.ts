import type { AgencyId } from "../shared-kernel/ids";
import { parseInvitationConfig, type InvitationSection } from "../shared-kernel/template-config.schema";
import { signToken, verifyToken } from "../shared-kernel/tokens";
import type { Clock } from "../shared/ports";
import { assertAdminWrite } from "../licensing/policy";
import type { Invitation } from "./entities";
import { NotFoundError } from "./errors";
import type { InvitationRepository } from "./ports";

export const COUPLE_LINK_TTL_MS = 30 * 24 * 60 * 60 * 1000;

export class CoupleLinkInvalidError extends Error {
  constructor(message = "Link chỉnh sửa không hợp lệ hoặc đã hết hạn") {
    super(message);
    this.name = "CoupleLinkInvalidError";
  }
}

export interface CoupleEditPayload {
  kind: "couple-edit";
  invitationId: string;
  agencyId: AgencyId;
}

export class CreateCoupleEditLink {
  constructor(
    private readonly deps: {
      repo: InvitationRepository;
      license: Parameters<typeof assertAdminWrite>[0];
      clock: Clock;
      guestSecret: string;
    },
  ) {}

  async execute(input: { invitationId: string; agencyId: AgencyId }): Promise<{ token: string; url: string }> {
    await assertAdminWrite(this.deps.license, this.deps.clock);
    const inv = await this.deps.repo.byId(input.invitationId, input.agencyId);
    if (!inv) {
      throw new NotFoundError("Không tìm thấy thiệp");
    }
    const token = signToken<CoupleEditPayload>(
      this.deps.guestSecret,
      { kind: "couple-edit", invitationId: inv.id, agencyId: input.agencyId },
      COUPLE_LINK_TTL_MS,
      this.deps.clock.now().getTime(),
    );
    return { token, url: `/sua/${token}` };
  }
}

export class VerifyCoupleEditLink {
  constructor(
    private readonly deps: {
      repo: InvitationRepository;
      clock: Clock;
      guestSecret: string;
    },
  ) {}

  async execute(input: { token: string }): Promise<Invitation | null> {
    const payload = verifyToken<CoupleEditPayload>(
      this.deps.guestSecret,
      input.token,
      this.deps.clock.now().getTime(),
    );
    if (!payload || payload.kind !== "couple-edit" || !payload.invitationId || !payload.agencyId) {
      return null;
    }
    return this.deps.repo.byId(payload.invitationId, payload.agencyId);
  }
}

export interface CoupleContentUpdates {
  heroTitle?: string;
  heroSubtitle?: string;
  intro?: string;
  storyHeading?: string;
  storyText?: string;
  galleryImages?: string[];
}

export class UpdateInvitationContent {
  constructor(
    private readonly deps: {
      repo: InvitationRepository;
      clock: Clock;
      guestSecret: string;
    },
  ) {}

  async execute(input: { token: string; updates: CoupleContentUpdates }): Promise<void> {
    const payload = verifyToken<CoupleEditPayload>(
      this.deps.guestSecret,
      input.token,
      this.deps.clock.now().getTime(),
    );
    if (!payload || payload.kind !== "couple-edit") {
      throw new CoupleLinkInvalidError();
    }
    const invitation = await this.deps.repo.byId(payload.invitationId, payload.agencyId);
    if (!invitation) {
      throw new CoupleLinkInvalidError();
    }

    const { updates } = input;
    const nextSections: InvitationSection[] = invitation.config.sections.map((s) => {
      if (s.kind === "hero") {
        return {
          ...s,
          title: updates.heroTitle !== undefined ? updates.heroTitle : s.title,
          subtitle: updates.heroSubtitle !== undefined ? updates.heroSubtitle : s.subtitle,
        };
      }
      if (s.kind === "couple-info") {
        return {
          ...s,
          // Giữ nguyên brideName/groomName — chỉ sửa intro
          intro: updates.intro !== undefined ? updates.intro : s.intro,
        };
      }
      return s;
    });

    if (updates.storyText !== undefined) {
      const paragraphs = updates.storyText
        .split(/\r?\n/)
        .map((p) => p.trim())
        .filter(Boolean);
      const storyIdx = nextSections.findIndex((s) => s.kind === "story");
      if (paragraphs.length > 0) {
        const heading =
          updates.storyHeading?.trim() ||
          (storyIdx >= 0 && nextSections[storyIdx]?.kind === "story"
            ? nextSections[storyIdx].heading
            : "Câu chuyện của hai bạn");
        const storySection: InvitationSection = { kind: "story", heading, paragraphs };
        if (storyIdx >= 0) nextSections[storyIdx] = storySection;
        else nextSections.push(storySection);
      } else if (storyIdx >= 0) {
        nextSections.splice(storyIdx, 1);
      }
    }

    if (updates.galleryImages !== undefined) {
      const validImages = updates.galleryImages
        .map((u) => u.trim())
        .filter((u) => /^https?:\/\//.test(u) || u.startsWith("/media/"));
      const galIdx = nextSections.findIndex((s) => s.kind === "gallery");
      if (validImages.length > 0) {
        const galSection: InvitationSection = { kind: "gallery", images: validImages };
        if (galIdx >= 0) nextSections[galIdx] = galSection;
        else nextSections.push(galSection);
      } else if (galIdx >= 0) {
        nextSections.splice(galIdx, 1);
      }
    }

    // Chỉ cập nhật config nội dung — KHÔNG đụng events, status, couple, templateId, slug
    invitation.config = parseInvitationConfig({
      theme: invitation.config.theme,
      musicKey: invitation.config.musicKey,
      sections: nextSections,
    });

    await this.deps.repo.save(invitation);
  }
}
