import type { AgencyId } from "../shared-kernel/ids";

export type ResponseType = "rsvp" | "wish";

export type ResponseSource = { kind: "guest"; guestId: string } | { kind: "anonymous" };

export interface GuestResponseInput {
  id: string;
  agencyId: AgencyId;
  invitationId: string;
  source: ResponseSource;
  senderName: string;
  message: string;
  ipHash: string;
  createdAt: Date;
}

function clampPartySize(raw: number): number {
  if (Number.isNaN(raw)) return 0;
  return Math.max(0, Math.min(10, Math.round(raw)));
}

export class GuestResponse {
  private constructor(
    public readonly id: string,
    public readonly agencyId: AgencyId,
    public readonly invitationId: string,
    public readonly type: ResponseType,
    public source: ResponseSource,
    public senderName: string,
    public message: string,
    public ipHash: string,
    public createdAt: Date,
    public attending: boolean | null,
    public partySize: number,
    public approved: boolean,
  ) {}

  static rsvp(input: GuestResponseInput & { attending: boolean; partySize: number }): GuestResponse {
    return new GuestResponse(
      input.id,
      input.agencyId,
      input.invitationId,
      "rsvp",
      input.source,
      input.senderName.trim(),
      input.message ?? "",
      input.ipHash,
      input.createdAt,
      input.attending,
      clampPartySize(input.partySize),
      true,
    );
  }

  static wish(input: GuestResponseInput): GuestResponse {
    return new GuestResponse(
      input.id,
      input.agencyId,
      input.invitationId,
      "wish",
      input.source,
      input.senderName.trim(),
      input.message,
      input.ipHash,
      input.createdAt,
      null,
      0,
      false,
    );
  }

  approve(): void {
    this.approved = true;
  }

  /** Dùng bởi adapters để dựng lại entity từ DB (không chạy invariant clamp — dữ liệu đã chuẩn khi lưu) */
  static rehydrate(input: {
    id: string;
    agencyId: AgencyId;
    invitationId: string;
    type: ResponseType;
    source: ResponseSource;
    senderName: string;
    message: string;
    ipHash: string;
    createdAt: Date;
    attending: boolean | null;
    partySize: number;
    approved: boolean;
  }): GuestResponse {
    return new GuestResponse(
      input.id,
      input.agencyId,
      input.invitationId,
      input.type,
      input.source,
      input.senderName,
      input.message,
      input.ipHash,
      input.createdAt,
      input.attending,
      input.partySize,
      input.approved,
    );
  }
}
