import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { findTemplate } from "@wedding/core";
import { getAdminSession } from "@web/auth/session";
import { SampleView } from "@web/components/site/sample-view";
import { getContainer } from "@web/composition";
import "../../globals.css";
import "../../site.css";
import "../../iphone.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Xem thử mẫu", robots: { index: false, follow: false } };

/** Studio xem thử mẫu mình có và mẫu đang bán trong kho. Cặp đôi không mở được trang này. */
export default async function TrialPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ anh?: string; khung?: string; may?: string }> }) {
  if (!(await getAdminSession())) redirect("/admin/login");
  const [{ id }, { anh, khung, may }] = await Promise.all([params, searchParams]);
  const c = getContainer();
  const template = findTemplate(id);
  const mine = (await c.license.entitlements()).templates.includes(id);
  const onSale = !mine && (await c.templateStore?.view().catch(() => null))?.items.some((i) => i.id === id);
  if (!template || (!mine && !onSale)) notFound();
  return (
    <SampleView template={template} photoSet={anh} path={`/xem-mau/${id}`} bare={khung === "1"} device={may === "tinh" ? "desktop" : "phone"}>
      <span>Xem thử {template.name}</span>
      <a className="btn" href={mine ? "/admin/templates" : "/admin/store"}>
        {mine ? "Về mẫu của tôi" : "Về kho mẫu"}
      </a>
    </SampleView>
  );
}
