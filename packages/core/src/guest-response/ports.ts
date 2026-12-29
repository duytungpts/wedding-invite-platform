import type { GuestResponse } from "./entities";

export interface GuestResponseRepository {
  /** RSVP của guest: latest-wins theo (invitationId, guestId) — thay row cũ, không đếm kép */
  appendOrReplaceGuestResponse(resp: GuestResponse): Promise<void>;
  append(resp: GuestResponse): Promise<void>;
  /** Cập nhật toàn bộ state entity (vd: duyệt lời chúc) theo id */
  update(resp: GuestResponse): Promise<void>;
  listByInvitation(invitationId: string): Promise<GuestResponse[]>;
}

export interface InvitationSummary {
  rsvpYes: number;
  rsvpNo: number;
  wishes: number;
}

export interface SummaryStore {
  /** Đếm lại từ danh sách responses — tránh drift */
  recount(invitationId: string): Promise<void>;
  get(invitationId: string): Promise<InvitationSummary>;
}

export interface ViewStore {
  /** Gộp theo ngày: upsert counter (agencyId, invitationId, day) */
  incrementDay(agencyId: string, invitationId: string, dayIso: string): Promise<void>;
}
