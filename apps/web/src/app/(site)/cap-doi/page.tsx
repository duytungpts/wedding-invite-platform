import Link from "next/link";
import { DEFAULT_SITE_PAGES } from "@wedding/core";
import { getContainer } from "@web/composition";
import { Button } from "@web/components/ui/button";

export const dynamic = "force-dynamic";

export default async function CouplesShowcasePage() {
  const container = getContainer();
  const [content, items] = await Promise.all([
    container.sitePages.get(container.agencyId, "couples").catch(() => null),
    container.invitations.listShowcase(container.agencyId).catch(() => []),
  ]);
  const page = content ?? DEFAULT_SITE_PAGES.couples;

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold text-wed-ink">{page.heroTitle}</h1>
        <p className="text-wed-muted max-w-2xl">{page.heroSubtitle}</p>
      </header>

      {items.length === 0 ? (
        <div className="rounded-xl border border-wed-line bg-white p-8 text-center text-wed-muted">
          Chưa có cặp đôi nào được hiển thị trên trang giới thiệu.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="showcase-grid">
          {items.map((item) => (
            <article
              key={item.id}
              data-showcase-slug={item.slug}
              className="rounded-xl border border-wed-line bg-white overflow-hidden flex flex-col"
            >
              <img
                src={item.coverImage}
                alt={`${item.groomName} & ${item.brideName}`}
                className="w-full h-48 object-cover"
              />
              <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-wed-ink">
                    {item.groomName} & {item.brideName}
                  </h2>
                  <p className="text-xs text-wed-muted">Ngày cưới: {item.weddingDate}</p>
                </div>
                <Link href={`/thiep/${item.slug}`}>
                  <Button variant="outline" size="sm" className="w-full">
                    Xem thiệp
                  </Button>
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
