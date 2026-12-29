import Link from "next/link";
import { DEFAULT_SITE_PAGES } from "@wedding/core";
import { getContainer } from "@web/composition";
import { Button } from "@web/components/ui/button";

export const dynamic = "force-dynamic";

export default async function PricingPage() {
  const container = getContainer();
  const page =
    (await container.sitePages.get(container.agencyId, "pricing").catch(() => null)) ??
    DEFAULT_SITE_PAGES.pricing;

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold text-wed-ink">{page.heroTitle}</h1>
        <p className="text-wed-muted max-w-2xl">{page.heroSubtitle}</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {page.sections.map((sec, i) => (
          <div key={i} className="rounded-xl border border-wed-line bg-white p-6 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <h2 className="text-xl font-semibold text-wed-ink">{sec.heading}</h2>
              <p className="text-sm text-wed-muted leading-relaxed">{sec.body}</p>
            </div>
            <Link href="/lien-he">
              <Button className="w-full">Đăng ký tư vấn</Button>
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
