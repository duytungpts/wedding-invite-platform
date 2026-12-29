"use server";

import { redirect } from "next/navigation";
import { isSitePageKey, PolicyBlockedError, SaveSitePage } from "@wedding/core";
import { getContainer } from "@web/composition";

export async function saveSitePageAction(formData: FormData): Promise<void> {
  const pageKey = String(formData.get("pageKey") ?? "");
  if (!isSitePageKey(pageKey)) {
    redirect("/admin/site/home");
  }

  const heroTitle = String(formData.get("heroTitle") ?? "").trim();
  const heroSubtitle = String(formData.get("heroSubtitle") ?? "").trim();
  const sections: Array<{ heading: string; body: string }> = [];
  for (let i = 1; i <= 4; i++) {
    const heading = String(formData.get(`section-heading-${i}`) ?? "").trim();
    const body = String(formData.get(`section-body-${i}`) ?? "").trim();
    if (heading) {
      sections.push({ heading, body });
    }
  }

  const container = getContainer();
  const uc = new SaveSitePage({
    repo: container.sitePages,
    license: container.license,
    clock: container.clock,
  });

  try {
    await uc.execute({
      agencyId: container.agencyId,
      pageKey,
      content: { heroTitle: heroTitle || "Tiêu đề", heroSubtitle, sections },
    });
  } catch (err) {
    if (err instanceof PolicyBlockedError) {
      redirect(`/admin/site/${pageKey}?error=${encodeURIComponent(err.message)}`);
    }
    throw err;
  }

  redirect(`/admin/site/${pageKey}?saved=1`);
}
