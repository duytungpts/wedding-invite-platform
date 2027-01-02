import type { AgencyId } from "../shared-kernel/ids";
import type { Clock, IdFactory } from "../shared/ports";
import { toDateTimeInputValue } from "../shared/time";
import { AccessPolicy } from "../licensing/policy";
import type { LicenseVerifier } from "../licensing/ports";
import { NotFoundError, PolicyBlockedError } from "../invitation/errors";
import type { GuestRepository, InvitationRepository } from "../invitation/ports";
import { lastCeremony, type Guest, type PublishedCard } from "../invitation/entities";
import type { PublicInvitation } from "../invitation/use-cases";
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
  guests: GuestRepository;
  license: LicenseVerifier;
}

async function loadPublishedInvitation(
  invitations: InvitationRepository,
  slug: string,
  agencyId: AgencyId,
): Promise<PublicInvitation> {
  const invitation = await invitations.bySlug(slug, agencyId);
  if (!invitation?.published) {
    throw new NotFoundError("Không tìm thấy thiệp");
  }
  return invitation as PublicInvitation;
}

async function assertCanRespond(
  license: LicenseVerifier,
  clock: Clock,
  card: PublishedCard,
): Promise<void> {
  const status = await license.status();
  const decision = AccessPolicy.decide(status, clock.now(), lastCeremony(card.content));
  if (!decision.publicRespond) {
    throw new PolicyBlockedError("Thiệp đã hết thời gian nhận phản hồi");
  }
}

/** Mã sai hoặc của thiệp khác thì coi như khách dùng link chung. */
async function findGuest(guests: GuestRepository, invitationId: string, key: string | null): Promise<Guest | null> {
  return key ? guests.byKey(invitationId, key) : null;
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
    guestKey: string | null;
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
    await assertCanRespond(this.deps.license, this.deps.clock, invitation.published);
    const guest = await findGuest(this.deps.guests, invitation.id, input.guestKey);
    const resp = GuestResponse.rsvp({
      id: this.deps.makeId(),
      agencyId: invitation.agencyId,
      invitationId: invitation.id,
      source: guest ? { kind: "guest", guestId: guest.id } : { kind: "anonymous" },
      senderName: guest?.name ?? input.senderName,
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
    guestKey: string | null;
    senderName: string;
    message: string;
    ipHash: string;
  }): Promise<void> {
    if (!(await this.deps.limiter.allow(`wish:${input.ipHash}`, 10, 60_000))) {
      throw new RateLimitError();
    }
    const invitation = await loadPublishedInvitation(this.deps.invitations, input.slug, input.agencyId);
    await assertCanRespond(this.deps.license, this.deps.clock, invitation.published);
    const guest = await findGuest(this.deps.guests, invitation.id, input.guestKey);
    const resp = GuestResponse.wish({
      id: this.deps.makeId(),
      agencyId: invitation.agencyId,
      invitationId: invitation.id,
      source: guest ? { kind: "guest", guestId: guest.id } : { kind: "anonymous" },
      senderName: guest?.name ?? input.senderName,
      message: input.message,
      ipHash: input.ipHash,
      createdAt: this.deps.clock.now(),
    });
    await persist(this.deps.responses, this.deps.summary, resp);
  }
}

export class RecordView {
  constructor(private readonly deps: Pick<BaseDeps, "guests" | "clock"> & { viewStore: ViewStore }) {}

  /** Chỉ ghi giờ mở của khách và lượt xem trong ngày, không ghi lại thiệp. */
  async execute(input: { invitationId: string; agencyId: AgencyId; guest: Guest | null }): Promise<void> {
    const now = this.deps.clock.now();
    if (input.guest && !input.guest.firstOpenedAt) {
      await this.deps.guests.markOpened(input.guest.id, now);
    }
    await this.deps.viewStore.incrementDay(input.agencyId, input.invitationId, toDateTimeInputValue(now).slice(0, 10));
  }
}

export class RevealGift {
  constructor(private readonly deps: Pick<BaseDeps, "invitations" | "limiter">) {}

  /** Số tài khoản chỉ được gửi khi khách bấm nút mừng cưới (BR21). */
  async execute(input: { slug: string; agencyId: AgencyId; ipHash: string }): Promise<{ invitationId: string; gift: PublishedCard["content"]["gift"] }> {
    if (!(await this.deps.limiter.allow(`gift:${input.ipHash}`, 10, 60_000))) {
      throw new RateLimitError();
    }
    const invitation = await loadPublishedInvitation(this.deps.invitations, input.slug, input.agencyId);
    return { invitationId: invitation.id, gift: invitation.published.content.gift };
  }
}
