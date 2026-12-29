import Link from "next/link";
import { DEFAULT_SITE_PAGES } from "@wedding/core";
import { getContainer } from "@web/composition";
import { Button } from "@web/components/ui/button";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const container = getContainer();
  const content =
    (await container.sitePages.get(container.agencyId, "home").catch(() => null)) ??
    DEFAULT_SITE_PAGES.home;

  return (
    <div className="space-y-12">
      <section className="rounded-2xl border border-wed-line bg-white p-8 md:p-12 text-center space-y-5 shadow-xs">
        <p className="text-xs uppercase tracking-[0.2em] text-wed-accent font-semibold">
          Thiệp cưới điện tử
        </p>
        <h1 className="text-3xl md:text-5xl font-bold tracking-tight text-wed-ink leading-tight">
          {content.heroTitle}
        </h1>
        <p className="text-base md:text-lg text-wed-muted max-w-2xl mx-auto leading-relaxed">
          {content.heroSubtitle}
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link href="/mau-thiep">
            <Button size="md">Khám phá mẫu thiệp</Button>
          </Link>
          <Link href="/lien-he">
            <Button variant="outline" size="md">Nhận tư vấn ngay</Button>
          </Link>
        </div>
      </section>

      {content.sections.length > 0 ? (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {content.sections.map((sec, i) => (
            <div key={i} className="rounded-xl border border-wed-line bg-white p-6 space-y-2">
              <h2 className="text-lg font-semibold text-wed-ink">{sec.heading}</h2>
              <p className="text-sm text-wed-muted leading-relaxed">{sec.body}</p>
            </div>
          ))}
        </section>
      ) : null}
    </div>
  );
}
