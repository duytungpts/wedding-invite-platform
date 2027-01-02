import { DEFAULT_SITE_PAGES, type SitePageContent, type SitePageKey } from "@wedding/core";
import { getContainer } from "@web/composition";

/** Nội dung studio đã viết, chưa viết thì dùng nội dung có sẵn. */
export async function sitePage(key: SitePageKey): Promise<SitePageContent> {
  const c = getContainer();
  return (await c.sitePages.get(c.agencyId, key)) ?? DEFAULT_SITE_PAGES[key];
}
