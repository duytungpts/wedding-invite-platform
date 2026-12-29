import { NextResponse } from "next/server";
import { z } from "zod";
import { NotFoundError, PolicyBlockedError, SubmitWish } from "@wedding/core";
import { getContainer } from "@web/composition";
import { hashIp } from "@web/lib/ip";

const BodySchema = z.object({
  senderName: z.string().min(1).max(80),
  message: z.string().min(1).max(500),
  guestToken: z.string().nullable().optional(),
});

export async function POST(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const parsed = BodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Dữ liệu không hợp lệ" }, { status: 400 });
  }
  const container = getContainer();
  const submit = new SubmitWish({
    responses: container.guestResponses,
    invitations: container.invitations,
    limiter: container.limiter,
    summary: container.summary,
    clock: container.clock,
    makeId: () => crypto.randomUUID(),
    guestSecret: container.guestSecret,
    license: container.license,
  });
  try {
    await submit.execute({
      slug,
      agencyId: container.agencyId,
      guestToken: parsed.data.guestToken ?? null,
      senderName: parsed.data.senderName,
      message: parsed.data.message,
      ipHash: hashIp(request),
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof NotFoundError) {
      return NextResponse.json({ error: err.message }, { status: 404 });
    }
    if (err instanceof PolicyBlockedError) {
      return NextResponse.json({ error: err.message }, { status: 403 });
    }
    if (err instanceof Error && err.name === "RateLimitError") {
      return NextResponse.json({ error: err.message }, { status: 429 });
    }
    throw err;
  }
}
