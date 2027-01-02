import { assertAdminWrite, NotFoundError } from "@wedding/core";
import { adminRoute } from "@web/lib/api";

/** Duyệt một lời chúc để hiện trên thiệp. */
export const POST = adminRoute(async (req, id, c) => {
  await assertAdminWrite(c.license, c.clock);
  const body = (await req.json().catch(() => null)) as { wishId?: unknown } | null;
  const invitation = await c.invitations.byId(id, c.agencyId);
  const wish = invitation && (await c.guestResponses.listByInvitation(id)).find((r) => r.type === "wish" && r.id === body?.wishId);
  if (!wish) throw new NotFoundError("Không tìm thấy lời chúc");
  wish.approve();
  await c.guestResponses.update(wish);
  await c.summary.recount(id);
});
