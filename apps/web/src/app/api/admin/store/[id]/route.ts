import { z } from "zod";
import { assertAdminWrite, findTemplate, NotFoundError, ValidationError } from "@wedding/core";
import { adminRoute } from "@web/lib/api";

const BodySchema = z.object({ action: z.enum(["buy", "gift", "cancel"]) });

/** Chuyển yêu cầu của studio lên trung tâm. Giá và số lượt do trung tâm quyết định. */
export const POST = adminRoute(async (req, id, c) => {
  const body = BodySchema.safeParse(await req.json().catch(() => null));
  if (!body.success) throw new ValidationError("Dữ liệu không hợp lệ");
  await assertAdminWrite(c.license, c.clock);
  // Mẫu chưa có trong phiên bản phần mềm này thì mua về cũng chưa dùng được
  if (!c.templateStore || !findTemplate(id)) throw new NotFoundError("Không có mẫu này trong kho.");
  await c.templateStore.act(id, body.data.action);
  await c.refreshRights();
});
