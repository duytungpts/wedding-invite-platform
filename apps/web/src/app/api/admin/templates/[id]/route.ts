import { z } from "zod";
import { SetTemplateVisibility, ValidationError } from "@wedding/core";
import { adminRoute } from "@web/lib/api";

const BodySchema = z.object({ visible: z.boolean() });

export const PUT = adminRoute(async (req, id, c) => {
  const body = BodySchema.safeParse(await req.json().catch(() => null));
  if (!body.success) throw new ValidationError("Dữ liệu không hợp lệ");
  await new SetTemplateVisibility({ profiles: c.agencyProfile, license: c.license, clock: c.clock }).execute({ templateId: id, visible: body.data.visible });
});
