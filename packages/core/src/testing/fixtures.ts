import { emptyContent, type InvitationContent } from "../shared-kernel/content.schema";
import type { Invitation } from "../invitation/entities";
import { NEUTRAL } from "../card/color";

/** Nội dung đủ để xuất bản. */
export function fullContent(patch: Partial<InvitationContent> = {}): InvitationContent {
  const c = emptyContent({ bride: "Thu Hà", groom: "Đức Minh", weddingDate: "2027-03-20" });
  c.events = [{ label: "Lễ thành hôn", date: "2027-03-20", time: "11:00", venue: "Nhà hàng Hoa Sen", address: "25 Trần Phú, Hải Phòng" }];
  c.photos = [{ assetId: "bia", role: "cover" }];
  return { ...c, ...patch };
}

export function invitationRow(patch: Partial<Invitation> = {}): Invitation {
  return {
    id: "inv-1",
    agencyId: "local",
    slug: "thu-ha-duc-minh-ab12",
    templateKey: "khoi-mau@1",
    draft: fullContent(),
    revision: 1,
    published: null,
    publishedAt: null,
    review: null,
    ...patch,
  };
}

export function publishedRow(content = fullContent()): Invitation {
  return invitationRow({
    draft: content,
    published: { content, templateKey: "khoi-mau@1", colors: NEUTRAL, revision: 1 },
    publishedAt: new Date("2027-01-01T00:00:00Z"),
  });
}
