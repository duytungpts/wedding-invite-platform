import type { AgencyId } from "../shared-kernel/ids";
import type { InvitationConfig } from "../shared-kernel/template-config.schema";
import type { Clock } from "../shared/ports";
import { EventInfo, Slug, WeddingDate } from "./value-objects";

export type InvitationStatus = "draft" | "published";

export class IncompleteInvitationError extends Error {
  constructor(message = "Thiệp chưa đủ thông tin để xuất bản") {
    super(message);
    this.name = "IncompleteInvitationError";
  }
}

export interface CoupleFields {
  id: string;
  agencyId: AgencyId;
  brideName: string;
  groomName: string;
  weddingDate: WeddingDate;
  contact?: string;
}

export class Couple {
  constructor(public readonly fields: CoupleFields) {}

  get brideName(): string {
    return this.fields.brideName;
  }

  get groomName(): string {
    return this.fields.groomName;
  }

  get weddingDate(): WeddingDate {
    return this.fields.weddingDate;
  }
}

export class Guest {
  constructor(
    public readonly id: string,
    public readonly invitationId: string,
    public displayName: string,
    public sortOrder: number,
    public linkTokenHash: string | null = null,
    public firstOpenedAt: Date | null = null,
  ) {}
}

export interface InvitationInput {
  id: string;
  agencyId: AgencyId;
  couple: Couple;
  slug: Slug;
  templateId: string;
  config: InvitationConfig;
}

export class Invitation {
  public events: EventInfo[] = [];
  public guests: Guest[] = [];
  public status: InvitationStatus = "draft";
  public showcase = false;
  public publishedAt: Date | null = null;

  private constructor(
    public readonly id: string,
    public readonly agencyId: AgencyId,
    public couple: Couple,
    public readonly slug: Slug,
    public templateId: string,
    public config: InvitationConfig,
  ) {}

  static create(input: InvitationInput): Invitation {
    return new Invitation(input.id, input.agencyId, input.couple, input.slug, input.templateId, input.config);
  }

  replaceEvents(events: EventInfo[]): void {
    this.events = [...events];
  }

  addGuests(names: string[], makeId: () => string): Guest[] {
    const added: Guest[] = [];
    for (const raw of names) {
      const displayName = raw.trim().replace(/\s+/g, " ");
      if (displayName.length === 0) continue;
      const key = displayName.toLowerCase();
      const exists = this.guests.some((g) => g.displayName.toLowerCase() === key);
      if (exists) continue;
      const guest = new Guest(makeId(), this.id, displayName, this.guests.length);
      this.guests.push(guest);
      added.push(guest);
    }
    return added;
  }

  markGuestOpened(guestId: string, at: Date): Guest | null {
    const guest = this.guests.find((g) => g.id === guestId) ?? null;
    if (guest && guest.firstOpenedAt === null) {
      guest.firstOpenedAt = at;
    }
    return guest;
  }

  publish(clock: Clock): void {
    if (this.couple.brideName.trim().length === 0 || this.couple.groomName.trim().length === 0) {
      throw new IncompleteInvitationError("Thiếu tên cô dâu hoặc chú rể");
    }
    if (!this.events.some((e) => e.isComplete())) {
      throw new IncompleteInvitationError("Thiếu ít nhất một lễ hoàn chỉnh (tên, thời gian, địa điểm)");
    }
    this.status = "published";
    this.publishedAt = clock.now();
  }

  lastLiveWedding(): Date | null {
    const datetimes = this.events.map((e) => e.fields.datetime).filter((d) => !Number.isNaN(d.getTime()));
    if (datetimes.length === 0) return null;
    return datetimes.reduce((latest, d) => (d > latest ? d : latest));
  }
}
