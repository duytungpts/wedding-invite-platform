import Link from "next/link";
import { DEFAULT_SITE_PAGES, TEMPLATE_REGISTRY } from "@wedding/core";
import { getContainer } from "@web/composition";
import { Button } from "@web/components/ui/button";

export const dynamic = "force-dynamic";

export default async function TemplatesGalleryPage() {
  const container = getContainer();
  const [content, profile] = await Promise.all([
    container.sitePages.get(container.agencyId, "templates").catch(() => null),
    container.agencyProfile.get().catch(() => null),
  ]);
  const page = content ?? DEFAULT_SITE_PAGES.templates;

  // Review Focus 4: chỉ hiển thị các mẫu nằm trong enabledTemplates của đại lý
  const enabledSet = profile ? new Set(profile.enabledTemplates) : null;
  const visibleTemplates = enabledSet
    ? TEMPLATE_REGISTRY.filter((t) => enabledSet.has(t.id))
    : TEMPLATE_REGISTRY;

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold text-wed-ink">{page.heroTitle}</h1>
        <p className="text-wed-muted max-w-2xl">{page.heroSubtitle}</p>
      </header>

      {visibleTemplates.length === 0 ? (
        <p className="text-wed-muted">Hiện chưa có mẫu thiệp nào được bật trong gói dịch vụ.</p>
      ) : (
        <div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
          data-testid="template-gallery"
        >
          {visibleTemplates.map((tpl) => (
            <article
              key={tpl.id}
              data-template-id={tpl.id}
              className="rounded-xl border border-wed-line bg-white overflow-hidden flex flex-col justify-between"
            >
              <div
                className="h-32 p-5 flex items-end justify-between"
                style={{
                  background: `linear-gradient(135deg, ${tpl.defaultConfig.theme.primary}, ${tpl.defaultConfig.theme.secondary})`,
                }}
              >
                <span className="text-white font-semibold text-lg drop-shadow-xs">{tpl.name}</span>
                <span className="text-xs px-2 py-0.5 rounded bg-white/20 text-white backdrop-blur-xs">
                  {tpl.id}
                </span>
              </div>
              <div className="p-5 space-y-4 flex-1 flex flex-col justify-between">
                <p className="text-sm text-wed-muted">{tpl.tagline}</p>
                <Link href={`/lien-he?mau=${encodeURIComponent(tpl.id)}`}>
                  <Button variant="outline" size="sm" className="w-full">
                    Chọn mẫu này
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
