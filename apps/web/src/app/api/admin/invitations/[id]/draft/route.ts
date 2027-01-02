import { z } from "zod";
import { SaveDraft, ValidationError } from "@wedding/core";
import { adminRoute } from "@web/lib/api";

const BodySchema = z.object({ revision: z.number().int(), templateId: z.string().max(60), content: z.unknown() });

export const PUT = adminRoute(async (req, id, c) => {
  const body = BodySchema.safeParse(await req.json().catch(() => null));
  if (!body.success) throw new ValidationError("Dữ liệu không hợp lệ");
  return new SaveDraft({ ...c, repo: c.invitations }).execute({
    invitationId: id,
    agencyId: c.agencyId,
    baseRevision: body.data.revision,
    templateId: body.data.templateId,
    content: body.data.content,
  });
});
