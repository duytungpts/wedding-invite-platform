import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GetReviewInvitation } from "@wedding/core";
import { InvitationCard } from "@wedding/templates";
import { getContainer } from "@web/composition";
import { loadCard } from "@web/lib/card";
import "../../review.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Bản xem thử thiệp cưới", robots: { index: false, follow: false }, referrer: "no-referrer" };

/** Cặp đôi soát bản nháp. Chỉ xem, không gửi được và không tính lượt mở. */
export default async function ReviewPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const c = getContainer();
  const inv = await new GetReviewInvitation({ repo: c.invitations, clock: c.clock }).execute({ token, agencyId: c.agencyId });
  if (!inv) notFound();
  return (
    <>
      <p className="review-note">Bản xem thử, chưa gửi khách. Hai bạn soát giúp tên, ngày giờ và địa chỉ, cần sửa thì nhắn studio.</p>
      <InvitationCard
        templateKey={inv.templateKey}
        version={String(inv.revision)}
        card={await loadCard(inv.id, inv.templateKey, inv.draft)}
        mode="review"
        slug={inv.slug}
        guestName={null}
        guestKey={null}
        previous={null}
        open={false}
        wishes={[]}
      />
    </>
  );
}
