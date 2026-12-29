"use server";

import { redirect } from "next/navigation";
import { CreateInvitation, PolicyBlockedError, SlugTakenError, getTemplateDef } from "@wedding/core";
import { getContainer } from "@web/composition";

export async function createInvitationAction(formData: FormData): Promise<void> {
  const container = getContainer();
  const templateId = String(formData.get("templateId") ?? "");
  const template = getTemplateDef(templateId);

  let invitationId: string | null = null;
  let errorMessage = "Có lỗi xảy ra";
  if (!template) {
    errorMessage = "Mẫu không tồn tại";
  } else {
    const create = new CreateInvitation({
      repo: container.invitations,
      makeId: () => crypto.randomUUID(),
      license: container.license,
      clock: container.clock,
    });
    try {
      const result = await create.execute({
        agencyId: container.agencyId,
        brideName: String(formData.get("brideName") ?? ""),
        groomName: String(formData.get("groomName") ?? ""),
        weddingDateIso: String(formData.get("weddingDate") ?? ""),
        templateId,
        slugRaw: String(formData.get("slug") ?? ""),
        defaultConfig: template.defaultConfig,
      });
      invitationId = result.invitationId;
    } catch (err) {
      if (err instanceof PolicyBlockedError) {
        errorMessage = err.message;
      } else {
        errorMessage = err instanceof SlugTakenError ? "Link này đã tồn tại, chọn link khác" : "Có lỗi xảy ra, thử lại";
      }
    }
  }

  if (invitationId) {
    redirect(`/admin/invitations/${invitationId}`);
  }
  redirect(`/admin/invitations/new?error=${encodeURIComponent(errorMessage)}`);
}
