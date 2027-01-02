import Link from "next/link";
import { InviteCall } from "@web/components/site/invite-call";
import { Sections } from "@web/components/site/sections";
import { TemplateGrid } from "@web/components/site/template-grid";
import { getContainer } from "@web/composition";
import { sitePage } from "@web/lib/site-page";
import { siteTemplates } from "@web/lib/templates";

export default async function TemplatesPage() {
  const [page, templates] = await Promise.all([sitePage("templates"), siteTemplates(getContainer())]);
  return (
    <>
      <h1>{page.heroTitle}</h1>
      <p className="intro">{page.heroSubtitle}</p>
      {templates.length > 0 ? (
        <TemplateGrid templates={templates} />
      ) : (
        <div className="empty">
          <h2>Đang cập nhật mẫu</h2>
          <p>Để lại số điện thoại, studio sẽ gửi mẫu cho hai bạn.</p>
          <Link className="btn" href="/lien-he">
            Liên hệ studio
          </Link>
        </div>
      )}
      <Sections sections={page.sections} />
      {templates.length > 0 && <InviteCall title="Chưa chọn được mẫu?" button="Nhờ studio gợi ý" />}
    </>
  );
}
