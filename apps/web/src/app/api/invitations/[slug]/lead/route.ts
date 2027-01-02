import { NextResponse } from "next/server";
import { z } from "zod";
import { SubmitContactLead } from "@wedding/core";
import { getContainer } from "@web/composition";
import { failure } from "@web/lib/api";
import { hashIp } from "@web/lib/ip";

const BodySchema = z.object({ name: z.string().max(200), phone: z.string().max(40), agreed: z.boolean() });

export async function POST(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const parsed = BodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Dữ liệu không hợp lệ" }, { status: 400 });
  }
  const c = getContainer();
  try {
    await new SubmitContactLead({ ...c, leads: c.contactLeads, makeId: () => crypto.randomUUID() }).execute({
      ...parsed.data,
      slug,
      agencyId: c.agencyId,
      studio: (await c.agencyProfile.get()).name,
      ipHash: hashIp(request),
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return failure(err);
  }
}
