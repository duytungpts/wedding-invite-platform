"use server";

import { redirect } from "next/navigation";
import {
  InvalidBrandError,
  PolicyBlockedError,
  UnknownTemplateError,
  UpdateAgencyProfile,
} from "@wedding/core";
import { getContainer } from "@web/composition";

export async function updateAgencySettingsAction(formData: FormData): Promise<void> {
  const container = getContainer();
  const uc = new UpdateAgencyProfile({
    profiles: container.agencyProfile,
    license: container.license,
    clock: container.clock,
  });

  const enabledTemplates = formData
    .getAll("enabledTemplates")
    .map((v) => String(v).trim())
    .filter(Boolean);

  try {
    await uc.execute({
      agencyId: container.agencyId,
      name: String(formData.get("name") ?? ""),
      primaryColor: String(formData.get("primaryColor") ?? "#a63d5f"),
      secondaryColor: String(formData.get("secondaryColor") ?? "#221b1e"),
      enabledTemplates,
      domain: String(formData.get("domain") ?? "") || null,
    });
  } catch (err) {
    if (
      err instanceof PolicyBlockedError ||
      err instanceof InvalidBrandError ||
      err instanceof UnknownTemplateError ||
      err instanceof Error
    ) {
      redirect(`/admin/settings?error=${encodeURIComponent(err.message)}`);
    }
    throw err;
  }

  redirect("/admin/settings?saved=1");
}
