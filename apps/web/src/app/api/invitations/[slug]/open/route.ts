import { NextResponse } from "next/server";
import { RecordView } from "@wedding/core";
import { getContainer } from "@web/composition";
import { hashIp } from "@web/lib/ip";

/**
 * Trang thiệp gọi vào đây sau khi đã chạy trên máy khách.
 * Không ghi lúc dựng trang, vì Zalo và Facebook tự mở link để lấy ảnh xem trước.
 */
export async function POST(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = getContainer();
  const body = (await request.json().catch(() => null)) as { guestKey?: unknown } | null;
  const invitation = await c.invitations.bySlug(slug, c.agencyId);
  if (invitation?.published && (await c.limiter.allow(`open:${hashIp(request)}`, 30, 60_000))) {
    const guest = typeof body?.guestKey === "string" ? await c.guests.byKey(invitation.id, body.guestKey) : null;
    await new RecordView({ guests: c.guests, clock: c.clock, viewStore: c.views }).execute({ invitationId: invitation.id, agencyId: c.agencyId, guest });
  }
  return new NextResponse(null, { status: 204 });
}
