import { leadConsent } from "@wedding/core";
import { ContactForm } from "@web/components/site/contact-form";
import { ContactLinks } from "@web/components/site/contact-links";
import { Sections } from "@web/components/site/sections";
import { getContainer } from "@web/composition";
import { contactLinks } from "@web/lib/contact";
import { sitePage } from "@web/lib/site-page";
import { siteTemplates } from "@web/lib/templates";

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ mau?: string }> }) {
  const c = getContainer();
  const [page, templates, profile, { mau }] = await Promise.all([sitePage("contact"), siteTemplates(c), c.agencyProfile.get(), searchParams]);
  const picked = templates.find((t) => t.id === mau);
  const links = contactLinks(profile.contact);
  return (
    <>
      <h1>{page.heroTitle}</h1>
      <p className="intro">{page.heroSubtitle}</p>
      <div className="lh">
        <ContactForm template={picked ? { id: picked.id, name: picked.name } : null} consent={leadConsent(profile.name)} />
        <aside>
          {links.length > 0 && (
            <section>
              <h2>Liên hệ trực tiếp</h2>
              <ContactLinks links={links} />
            </section>
          )}
          <section>
            <h2>Chuẩn bị sẵn để làm thiệp nhanh</h2>
            <ul>
              <li>Ngày giờ và địa chỉ từng buổi lễ</li>
              <li>Tên cha mẹ hai bên</li>
              <li>Ảnh cưới, gửi ảnh gốc</li>
              <li>Danh sách khách mời</li>
            </ul>
          </section>
        </aside>
      </div>
      <Sections sections={page.sections} />
    </>
  );
}
