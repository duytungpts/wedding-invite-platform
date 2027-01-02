import { CreateReviewLink } from "@wedding/core";
import { adminRoute } from "@web/lib/api";
import { randomCode } from "@web/lib/code";

export const POST = adminRoute(async (_req, id, c) => {
  const { token } = await new CreateReviewLink({ ...c, repo: c.invitations, makeCode: randomCode }).execute({ invitationId: id, agencyId: c.agencyId });
  return { path: `/xem-thu/${token}` };
});
