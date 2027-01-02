import type { AgencyId } from "../shared-kernel/ids";
import type { InvitationContent } from "../shared-kernel/content.schema";
import { eventInstant } from "../card/calendar";
import type { Tones } from "../card/color";

export type InvitationStatus = "draft" | "published";

/** Bản khách đang thấy. Sửa nháp không ảnh hưởng tới bản này cho đến khi xuất bản lại. */
export interface PublishedCard {
  content: InvitationContent;
  templateKey: string;
  colors: Tones;
  /** Lần lưu nháp đã được xuất bản, để biết nháp có gì mới hơn không. */
  revision: number;
}

export interface Invitation {
  id: string;
  agencyId: AgencyId;
  slug: string;
  templateKey: string;
  draft: InvitationContent;
  revision: number;
  published: PublishedCard | null;
  publishedAt: Date | null;
  review: { token: string; expiresAt: Date } | null;
}

export interface Guest {
  id: string;
  invitationId: string;
  name: string;
  /** Mã trong link riêng của khách. */
  key: string;
  firstOpenedAt: Date | null;
}

export const statusOf = (inv: Pick<Invitation, "published">): InvitationStatus => (inv.published ? "published" : "draft");

export const hasUnpublishedChanges = (inv: Invitation): boolean =>
  inv.published !== null && inv.published.revision !== inv.revision;

/** Giờ của lễ muộn nhất, dùng tính hạn nhận phản hồi (BR15). */
export function lastCeremony(content: InvitationContent): Date | null {
  const times = content.events.map(eventInstant).filter((d): d is Date => d !== null);
  return times.length ? new Date(Math.max(...times.map((d) => d.getTime()))) : null;
}

/** Mọi mã ảnh mà một nội dung thiệp đang dùng. */
export function usedAssetIds(content: InvitationContent): string[] {
  return [...content.photos.map((p) => p.assetId), ...content.gift.flatMap((g) => (g.qrAssetId ? [g.qrAssetId] : []))];
}
