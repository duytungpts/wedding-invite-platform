"use server";

import { headers } from "next/headers";
import { LeadRateLimitError, SubmitContactLead, ValidationError } from "@wedding/core";
import { getContainer } from "@web/composition";
import { hashIp } from "@web/lib/ip";
import { siteTemplates } from "@web/lib/templates";

export interface ContactState {
  sent: boolean;
  error: string | null;
}

export async function submitContact(_: ContactState, form: FormData): Promise<ContactState> {
  const c = getContainer();
  const text = (name: string) => String(form.get(name) ?? "");
  const [templates, profile] = await Promise.all([siteTemplates(c), c.agencyProfile.get()]);
  try {
    await new SubmitContactLead({ ...c, leads: c.contactLeads, makeId: () => crypto.randomUUID() }).execute({
      agencyId: c.agencyId,
      studio: profile.name,
      name: text("name"),
      phone: text("phone"),
      agreed: form.has("agreed"),
      message: text("message"),
      templateId: templates.find((t) => t.id === text("template"))?.id ?? null,
      ipHash: hashIp({ headers: await headers() }),
    });
    return { sent: true, error: null };
  } catch (err) {
    if (err instanceof ValidationError || err instanceof LeadRateLimitError) return { sent: false, error: err.message };
    throw err;
  }
}
