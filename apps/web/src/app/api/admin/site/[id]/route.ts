import { isSitePageKey, NotFoundError, SaveSitePage } from "@wedding/core";
import { adminRoute } from "@web/lib/api";

export const PUT = adminRoute(async (req, id, c) => {
  if (!isSitePageKey(id)) throw new NotFoundError("Không có trang này");
  await new SaveSitePage({ repo: c.sitePages, license: c.license, clock: c.clock }).execute({
    agencyId: c.agencyId,
    pageKey: id,
    content: await req.json().catch(() => null),
  });
});
