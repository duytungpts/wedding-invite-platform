import Link from "next/link";
import { CoupleGrid, shownCouples } from "@web/components/site/couples";
import { Included } from "@web/components/site/included";
import { InviteCall } from "@web/components/site/invite-call";
import { LivePhone } from "@web/components/site/live-phone";
import { Questions } from "@web/components/site/questions";
import { Sections } from "@web/components/site/sections";
import { TemplateGrid } from "@web/components/site/template-grid";
import { getContainer } from "@web/composition";
import { sitePage } from "@web/lib/site-page";
import { siteTemplates } from "@web/lib/templates";

const HOME_TEMPLATES = 8;
const HOME_COUPLES = 3;

export default async function HomePage() {
  const c = getContainer();
  const [page, templates, couples, profile] = await Promise.all([sitePage("home"), siteTemplates(c), shownCouples(c), c.agencyProfile.get()]);
  const first = templates[0];
  return (
    <>
      <section className={first ? "hero" : "hero trong"}>
        <div>
          <h1 className="lead">{page.heroTitle}</h1>
          <p className="intro">{page.heroSubtitle}</p>
          <div className="nut">
            {first && (
              <Link className="btn" href="/mau-thiep">
                Xem mẫu thiệp
              </Link>
            )}
            <Link className={first ? "btn ghost" : "btn"} href="/lien-he">
              Liên hệ studio
            </Link>
          </div>
        </div>
        {first && <LivePhone id={first.id} name={first.name} />}
      </section>
      {templates.length > 0 && (
        <section>
          <div className="dau">
            <h2>Chọn một mẫu hai bạn thích</h2>
            {templates.length > HOME_TEMPLATES && (
              <Link className="link" href="/mau-thiep">
                Xem cả {templates.length} mẫu
              </Link>
            )}
          </div>
          <TemplateGrid templates={templates.slice(0, HOME_TEMPLATES)} />
        </section>
      )}
      {templates.length > 0 && <Included templateId={templates.at(-1)!.id} />}
      <Sections sections={page.sections} />
      {couples.length > 0 && (
        <section>
          <div className="dau">
            <h2>Cặp đôi đã chọn {profile.name}</h2>
            {couples.length > HOME_COUPLES && (
              <Link className="link" href="/cap-doi">
                Xem thêm
              </Link>
            )}
          </div>
          <CoupleGrid couples={couples.slice(0, HOME_COUPLES)} />
        </section>
      )}
      <Questions />
      <InviteCall title="Hai bạn cưới ngày nào?" button="Để lại số điện thoại" />
    </>
  );
}
