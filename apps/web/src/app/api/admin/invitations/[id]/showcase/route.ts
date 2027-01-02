import { z } from "zod";
import { assertAdminWrite, ValidationError } from "@wedding/core";
import { adminRoute } from "@web/lib/api";

const BodySchema = z.object({ agreed: z.boolean() });

/** Studio xác nhận cặp đôi đã đồng ý cho giới thiệu trên website. */
export const PUT = adminRoute(async (req, id, c) => {
  const body = BodySchema.safeParse(await req.json().catch(() => null));
  if (!body.success) throw new ValidationError("Dữ liệu không hợp lệ");
  await assertAdminWrite(c.license, c.clock);
  await c.invitations.setShowcase(id, c.agencyId, body.data.agreed);
});
