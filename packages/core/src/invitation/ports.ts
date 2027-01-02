import type { AgencyId } from "../shared-kernel/ids";
import type { InvitationContent } from "../shared-kernel/content.schema";
import type { Guest, Invitation, InvitationStatus, PublishedCard } from "./entities";

export interface InvitationAdminRow {
  id: string;
  slug: string;
  coupleNames: string;
  status: InvitationStatus;
  weddingDate: string;
}

/** Cặp đôi trên website đại lý. Không có đường dẫn tới thiệp thật (BR21). */
export interface ShowcaseRow {
  id: string;
  coupleNames: string;
  weddingDate: string;
  coverAssetId: string | null;
}

export interface InvitationRepository {
  bySlug(slug: string, agencyId: AgencyId): Promise<Invitation | null>;
  byId(id: string, agencyId: AgencyId): Promise<Invitation | null>;
  byReviewToken(token: string, agencyId: AgencyId): Promise<Invitation | null>;
  slugExists(slug: string, agencyId: AgencyId): Promise<boolean>;
  create(inv: Invitation): Promise<void>;
  /** Chỉ ghi khi số lần lưu còn đúng. Trả số lần lưu mới, hoặc null khi đã có người lưu trước. */
  saveDraft(input: {
    id: string;
    agencyId: AgencyId;
    baseRevision: number;
    templateKey: string;
    draft: InvitationContent;
  }): Promise<number | null>;
  /** Chỉ ghi khi nháp vẫn là bản `card.revision`. */
  publish(input: { id: string; agencyId: AgencyId; card: PublishedCard; at: Date }): Promise<boolean>;
  setReview(id: string, agencyId: AgencyId, review: { token: string; expiresAt: Date }): Promise<void>;
  listForAdmin(agencyId: AgencyId): Promise<InvitationAdminRow[]>;
  listShowcase(agencyId: AgencyId): Promise<ShowcaseRow[]>;
  setShowcase(id: string, agencyId: AgencyId, on: boolean): Promise<void>;
}

export interface GuestRepository {
  list(invitationId: string): Promise<Guest[]>;
  byKey(invitationId: string, key: string): Promise<Guest | null>;
  add(agencyId: AgencyId, guests: Guest[]): Promise<void>;
  /** Chỉ ghi giờ mở lần đầu, không đụng tới nội dung thiệp. */
  markOpened(guestId: string, at: Date): Promise<void>;
}
