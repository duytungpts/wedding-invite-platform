import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { InvitationCard } from "@wedding/templates";
import { getAdminSession } from "@web/auth/session";
import { getContainer } from "@web/composition";
import { loadCard } from "@web/lib/card";
import { DeviceSwitch, DeviceView } from "@web/components/device-view";
import { PreviewBridge } from "./preview-bridge";
import "../../globals.css";
import "../../site.css";
import "../../iphone.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Xem trước thiệp", robots: { index: false, follow: false } };

/** Xem trước bản nháp. Có khung=1 là bản nằm trong khung iPhone. Chỉ studio đã đăng nhập mở được. */
export default async function PreviewPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ khung?: string; may?: string }> }) {
  if (!(await getAdminSession())) redirect("/admin/login");
  const [{ id }, { khung, may }] = await Promise.all([params, searchParams]);
  const c = getContainer();
  const inv = await c.invitations.byId(id, c.agencyId);
  if (!inv) notFound();
  const card = (
    <>
      <PreviewBridge />
      <InvitationCard
        templateKey={inv.templateKey}
        version={String(inv.revision)}
        card={await loadCard(inv.id, inv.templateKey, inv.draft)}
        mode="preview"
        slug={inv.slug}
        guestName={null}
        guestKey={null}
        previous={null}
        open={false}
        wishes={[]}
      />
    </>
  );
  if (khung === "1") return card;
  const path = `/xem-truoc/${id}`;
  const desktop = may === "tinh";
  return (
    <>
      <DeviceView src={`${path}?khung=1`} desktop={desktop}>
        {card}
      </DeviceView>
      <div className="choose rieng">
        <DeviceSwitch phone={path} wide={`${path}?may=tinh`} desktop={desktop} />
      </div>
    </>
  );
}
