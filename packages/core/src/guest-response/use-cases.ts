import type { AgencyId } from "../shared-kernel/ids";
import { verifyGuestLink } from "../shared-kernel/tokens";
import type { Clock, IdFactory } from "../shared/ports";
import { AccessPolicy } from "../licensing/policy";
import type { LicenseVerifier } from "../licensing/ports";
import { NotFoundError, PolicyBlockedError } from "../invitation/errors";
import type { InvitationRepository } from "../invitation/ports";
import type { Invitation } from "../invitation/entities";
import { GuestResponse } from "./entities";
import type {
  GuestResponseRepository,
  SummaryStore,
  ViewStore,
} from "./ports";

export class RateLimitError extends Error {
  constructor() {
    super("Bạn gửi quá nhiều lần, vui lòng đợi một lát rồi thử lại.");
    this.name = "RateLimitError";
  }
}

interface BaseDeps {
  responses: GuestResponseRepository;
  invitations: InvitationRepository;
  limiter: { allow(key: string, limit: number, windowMs: number): Promise<boolean> };
  summary: SummaryStore;
  clock: Clock;
  makeId: IdFactory;
  guestSecret: string;
  license: LicenseVerifier;
}

async function loadPublishedInvitation(
  invitations: InvitationRepository,
  slug: string,
  agencyId: AgencyId,
): Promise<Invitation> {
  const invitation = await invitations.bySlug(slug, agencyId);
  if (!invitation || invitation.status !== "published") {
    throw new NotFoundError("Không tìm thấy thiệp");
  }
  return invitation;
}

async function assertCanRespond(
  license: LicenseVerifier,
  clock: Clock,
  invitation: Invitation,
): Promise<void> {
  const status = await license.status();
  const decision = AccessPolicy.decide(status, clock.now(), invitation.lastLiveWedding());
  if (!decision.publicRespond) {
    throw new PolicyBlockedError("Thiệp đã hết thời gian nhận phản hồi");
  }
}

function resolveSource(
  guestSecret: string,
  guestToken: string | null,
  invitationId: string,
): { kind: "guest"; guestId: string } | { kind: "anonymous" } {
  if (guestToken === null || guestToken.length === 0) {
    return { kind: "anonymous" };
  }
  const payload = verifyGuestLink(guestSecret, guestToken);
  if (payload === null || payload.invitationId !== invitationId) {
    return { kind: "anonymous" };
  }
  return { kind: "guest", guestId: payload.guestId };
}

async function persist(
  responses: GuestResponseRepository,
  summary: SummaryStore,
  resp: GuestResponse,
): Promise<void> {
  if (resp.source.kind === "guest") {
    await responses.appendOrReplaceGuestResponse(resp);
  } else {
    await responses.append(resp);
  }
  await summary.recount(resp.invitationId);
}

export class SubmitRsvp {
  constructor(private readonly deps: BaseDeps) {}

  async execute(input: {
    slug: string;
    agencyId: AgencyId;
    guestToken: string | null;
    senderName: string;
    attending: boolean;
    partySize: number;
    message?: string;
    ipHash: string;
  }): Promise<void> {
    if (!(await this.deps.limiter.allow(`rsvp:${input.ipHash}`, 5, 60_000))) {
      throw new RateLimitError();
    }
    const invitation = await loadPublishedInvitation(this.deps.invitations, input.slug, input.agencyId);
    await assertCanRespond(this.deps.license, this.deps.clock, invitation);
    const resp = GuestResponse.rsvp({
      id: this.deps.makeId(),
      agencyId: invitation.agencyId,
      invitationId: invitation.id,
      source: resolveSource(this.deps.guestSecret, input.guestToken, invitation.id),
      senderName: input.senderName,
      attending: input.attending,
      partySize: input.partySize,
      message: input.message ?? "",
      ipHash: input.ipHash,
      createdAt: this.deps.clock.now(),
    });
    await persist(this.deps.responses, this.deps.summary, resp);
  }
}

export class SubmitWish {
  constructor(private readonly deps: BaseDeps) {}

  async execute(input: {
    slug: string;
    agencyId: AgencyId;
    guestToken: string | null;
    senderName: string;
    message: string;
    ipHash: string;
  }): Promise<void> {
    if (!(await this.deps.limiter.allow(`wish:${input.ipHash}`, 10, 60_000))) {
      throw new RateLimitError();
    }
    const invitation = await loadPublishedInvitation(this.deps.invitations, input.slug, input.agencyId);
    await assertCanRespond(this.deps.license, this.deps.clock, invitation);
    const resp = GuestResponse.wish({
      id: this.deps.makeId(),
      agencyId: invitation.agencyId,
      invitationId: invitation.id,
      source: resolveSource(this.deps.guestSecret, input.guestToken, invitation.id),
      senderName: input.senderName,
      message: input.message,
      ipHash: input.ipHash,
      createdAt: this.deps.clock.now(),
    });
    await persist(this.deps.responses, this.deps.summary, resp);
  }
}

export class RecordView {
  constructor(
    private readonly deps: Omit<BaseDeps, "limiter"> & { viewStore: ViewStore },
  ) {}

  async execute(input: { slug: string; agencyId: AgencyId; guestToken: string | null }): Promise<void> {
    const invitation = await loadPublishedInvitation(this.deps.invitations, input.slug, input.agencyId);
    const now = this.deps.clock.now();
    const payload = input.guestToken === null ? null : verifyGuestLink(this.deps.guestSecret, input.guestToken);
    if (payload !== null && payload.invitationId === invitation.id) {
      invitation.markGuestOpened(payload.guestId, now);
      await this.deps.invitations.save(invitation);
    }
    await this.deps.viewStore.incrementDay(invitation.agencyId, invitation.id, now.toISOString().slice(0, 10));
  }
}
