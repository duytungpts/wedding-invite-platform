"use server";

import { notFound, redirect } from "next/navigation";
import { CoupleLinkInvalidError, UpdateInvitationContent } from "@wedding/core";
import { getContainer } from "@web/composition";

export async function updateCoupleContentAction(formData: FormData): Promise<void> {
  const token = String(formData.get("token") ?? "");
  const container = getContainer();
  const useCase = new UpdateInvitationContent({
    repo: container.invitations,
    clock: container.clock,
    guestSecret: container.guestSecret,
  });

  const galleryRaw = String(formData.get("galleryImages") ?? "");
  const galleryImages = galleryRaw
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean);

  try {
    await useCase.execute({
      token,
      updates: {
        heroTitle: String(formData.get("heroTitle") ?? "").trim(),
        heroSubtitle: String(formData.get("heroSubtitle") ?? "").trim(),
        intro: String(formData.get("intro") ?? ""),
        storyHeading: String(formData.get("storyHeading") ?? "").trim(),
        storyText: String(formData.get("storyText") ?? ""),
        galleryImages,
      },
    });
  } catch (err) {
    if (err instanceof CoupleLinkInvalidError) {
      notFound();
    }
    throw err;
  }

  redirect(`/sua/${encodeURIComponent(token)}?saved=1`);
}
