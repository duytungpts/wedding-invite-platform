import { NextResponse } from "next/server";
import { RevealGift, toPhotoAssets } from "@wedding/core";
import { getContainer } from "@web/composition";
import { failure } from "@web/lib/api";
import { hashIp } from "@web/lib/ip";

/** Số tài khoản chỉ trả về khi khách bấm nút mừng cưới. */
export async function POST(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = getContainer();
  try {
    const { invitationId, gift } = await new RevealGift(c).execute({ slug, agencyId: c.agencyId, ipHash: hashIp(request) });
    const assets = toPhotoAssets(await c.mediaStore.listByInvitation(invitationId));
    return NextResponse.json({
      gifts: gift.map(({ qrAssetId, ...g }) => ({ ...g, qrUrl: (qrAssetId && assets.get(qrAssetId)?.variants.at(-1)?.url) || null })),
    });
  } catch (err) {
    return failure(err);
  }
}
