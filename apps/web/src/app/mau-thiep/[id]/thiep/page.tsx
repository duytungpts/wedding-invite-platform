import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SampleView } from "@web/components/site/sample-view";
import { getContainer } from "@web/composition";
import { siteTemplates } from "@web/lib/templates";
import "../../../globals.css";
import "../../../site.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Thiệp mẫu", robots: { index: false, follow: false } };

/** Thiệp mẫu kín màn hình. Có khung=1 thì là bản đặt trong khung ở trang giới thiệu mẫu. Chỉ mở được mẫu đang hiện trên website (BR06). */
export default async function SamplePage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ anh?: string; khung?: string }> }) {
  const [{ id }, { anh, khung }] = await Promise.all([params, searchParams]);
  const template = (await siteTemplates(getContainer())).find((t) => t.id === id);
  if (!template) notFound();
  return (
    <SampleView template={template} photoSet={anh} path={`/mau-thiep/${id}/thiep`} bare={khung === "1"}>
      <a className="btn ghost" href={`/mau-thiep/${id}`}>
        Về trang mẫu
      </a>
      <a className="btn" href={`/lien-he?mau=${id}`}>
        Chọn mẫu này
      </a>
    </SampleView>
  );
}
