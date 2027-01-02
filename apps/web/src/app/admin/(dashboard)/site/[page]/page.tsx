import Link from "next/link";
import { notFound } from "next/navigation";
import { isSitePageKey, SITE_PAGE_KEYS, SITE_PAGE_LABELS } from "@wedding/core";
import { SaveSwitch } from "@web/components/admin/save-switch";
import { SitePageForm } from "@web/components/admin/site-page-form";
import { getContainer } from "@web/composition";
import { sitePage } from "@web/lib/site-page";

const PATHS = { home: "/", templates: "/mau-thiep", couples: "/cap-doi", pricing: "/bang-gia", contact: "/lien-he" } as const;

export default async function AdminSitePage({ params }: { params: Promise<{ page: string }> }) {
  const { page } = await params;
  if (!isSitePageKey(page)) notFound();
  return (
    <div className="adm">
      <div className="top">
        <h1>Website</h1>
        <a className="btn ghost" href={PATHS[page]} target="_blank" rel="noopener">
          Xem trang này
        </a>
      </div>
      <nav className="tabs" aria-label="Trang của website">
        {SITE_PAGE_KEYS.map((key) => (
          <Link key={key} href={`/admin/site/${key}`} aria-current={key === page ? "page" : undefined}>
            {SITE_PAGE_LABELS[key]}
          </Link>
        ))}
      </nav>
      <SitePageForm key={page} pageKey={page} initial={await sitePage(page)} path={PATHS[page]} />
      {page === "couples" && <Couples />}
    </div>
  );
}

async function Couples() {
  const c = getContainer();
  const [all, shown] = await Promise.all([c.invitations.listForAdmin(c.agencyId), c.invitations.listShowcase(c.agencyId)]);
  const published = all.filter((i) => i.status === "published");
  return (
    <section className="sec" style={{ marginTop: 34 }}>
      <h2>Cặp đôi được giới thiệu</h2>
      <p className="muted small">Chỉ hiện ảnh bìa, tên và tháng cưới. Không dẫn tới thiệp.</p>
      {published.length === 0 && <p className="muted">Chưa có thiệp nào được xuất bản.</p>}
      {published.map((i) => (
        <div key={i.id} style={{ marginBottom: 12 }}>
          <SaveSwitch
            url={`/api/admin/invitations/${i.id}/showcase`}
            field="agreed"
            on={shown.some((s) => s.id === i.id)}
            label={`${i.coupleNames} đã đồng ý cho giới thiệu`}
            saidOn="Cặp đôi đã hiện trên website."
            saidOff="Đã gỡ cặp đôi khỏi website."
          />
        </div>
      ))}
    </section>
  );
}
