import { AddGuests, ValidationError } from "@wedding/core";
import { adminRoute } from "@web/lib/api";
import { randomCode } from "@web/lib/code";

export const POST = adminRoute(async (req, id, c) => {
  const body = (await req.json().catch(() => null)) as { names?: unknown } | null;
  if (typeof body?.names !== "string") throw new ValidationError("Dữ liệu không hợp lệ");
  return new AddGuests({ ...c, repo: c.invitations, makeId: () => crypto.randomUUID(), makeCode: randomCode }).execute({
    invitationId: id,
    agencyId: c.agencyId,
    names: body.names.split(/\r?\n/),
  });
});
