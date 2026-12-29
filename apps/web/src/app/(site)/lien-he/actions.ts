"use server";

import crypto from "node:crypto";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { LeadRateLimitError, SubmitContactLead, ValidationError } from "@wedding/core";
import { getContainer } from "@web/composition";

export async function submitContactLeadAction(formData: FormData): Promise<void> {
  const container = getContainer();
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";
  const ipHash = crypto.createHash("sha256").update(ip).digest("hex").slice(0, 16);

  const uc = new SubmitContactLead({
    leads: container.contactLeads,
    limiter: container.limiter,
    clock: container.clock,
    makeId: () => crypto.randomUUID(),
  });

  try {
    await uc.execute({
      agencyId: container.agencyId,
      name: String(formData.get("name") ?? ""),
      phone: String(formData.get("phone") ?? ""),
      message: String(formData.get("message") ?? ""),
      ipHash,
    });
  } catch (err) {
    if (err instanceof ValidationError || err instanceof LeadRateLimitError) {
      redirect(`/lien-he?error=${encodeURIComponent(err.message)}`);
    }
    throw err;
  }

  redirect("/lien-he?sent=1");
}
