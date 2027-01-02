import { NextResponse } from "next/server";
import { z } from "zod";
import { SubmitRsvp } from "@wedding/core";
import { getContainer } from "@web/composition";
import { failure } from "@web/lib/api";
import { hashIp } from "@web/lib/ip";

const BodySchema = z.object({
  senderName: z.string().trim().min(1).max(80),
  attending: z.boolean(),
  partySize: z.number().int().min(0).max(10),
  guestKey: z.string().max(40).nullable().default(null),
});

export async function POST(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const parsed = BodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Dữ liệu không hợp lệ" }, { status: 400 });
  }
  const c = getContainer();
  try {
    await new SubmitRsvp({ ...c, responses: c.guestResponses, makeId: () => crypto.randomUUID() }).execute({
      slug,
      agencyId: c.agencyId,
      ipHash: hashIp(request),
      ...parsed.data,
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return failure(err);
  }
}
