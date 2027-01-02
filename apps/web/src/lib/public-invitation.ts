import { cache } from "react";
import { headers } from "next/headers";
import { GetPublicInvitation } from "@wedding/core";
import { getContainer } from "@web/composition";
import { hashIp } from "@web/lib/ip";

const MISSES = 30;
const MISS_WINDOW_MS = 10 * 60_000;

/** Dò nhiều đường dẫn sai thì tạm ngừng trả lời, để người lạ không quét ra thiệp (BR21). */
export const loadPublic = cache(async (slug: string) => {
  const c = getContainer();
  const key = `slug:${hashIp({ headers: await headers() })}`;
  if (await c.limiter.exhausted(key, MISSES, MISS_WINDOW_MS)) return null;
  const found = await new GetPublicInvitation({ repo: c.invitations, license: c.license, clock: c.clock }).execute({ slug, agencyId: c.agencyId });
  if (!found) await c.limiter.allow(key, MISSES, MISS_WINDOW_MS);
  return found;
});
