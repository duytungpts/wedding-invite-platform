import Link from "next/link";
import { CoupleGrid, shownCouples } from "@web/components/site/couples";
import { InviteCall } from "@web/components/site/invite-call";
import { Sections } from "@web/components/site/sections";
import { getContainer } from "@web/composition";
import { sitePage } from "@web/lib/site-page";

export default async function CouplesPage() {
  const [page, couples] = await Promise.all([sitePage("couples"), shownCouples(getContainer())]);
  return (
    <>
      <h1>{page.heroTitle}</h1>
      <p className="intro">{page.heroSubtitle}</p>
      {couples.length > 0 ? (
        <CoupleGrid couples={couples} />
      ) : (
        <div className="empty">
          <h2>Chưa có cặp đôi nào để giới thiệu</h2>
          <p>Hai bạn xem trước các mẫu thiệp nhé.</p>
          <Link className="btn" href="/mau-thiep">
            Xem mẫu thiệp
          </Link>
        </div>
      )}
      <Sections sections={page.sections} />
      {couples.length > 0 && <InviteCall title="Thiệp tiếp theo là của hai bạn" button="Để lại số điện thoại" />}
    </>
  );
}
