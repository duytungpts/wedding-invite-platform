import { NextResponse } from "next/server";
import { z } from "zod";
import { CreateInvitation } from "@wedding/core";
import { getAdminSession } from "@web/auth/session";
import { getContainer } from "@web/composition";
import { failure } from "@web/lib/api";
import { randomCode } from "@web/lib/code";

const BodySchema = z.object({
  brideName: z.string().trim().min(1).max(80),
  groomName: z.string().trim().min(1).max(80),
  weddingDate: z.string().min(1).max(10),
  templateId: z.string().max(60),
});

export async function POST(req: Request) {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: "Phiên đăng nhập đã hết. Đăng nhập lại để tiếp tục." }, { status: 401 });
  }
  const body = BodySchema.safeParse(await req.json().catch(() => null));
  if (!body.success) {
    return NextResponse.json({ error: "Kiểm tra lại tên và ngày cưới." }, { status: 400 });
  }
  const c = getContainer();
  try {
    const create = new CreateInvitation({ ...c, repo: c.invitations, makeId: () => crypto.randomUUID(), makeCode: randomCode });
    return NextResponse.json(await create.execute({ agencyId: c.agencyId, ...body.data }), { status: 201 });
  } catch (err) {
    return failure(err);
  }
}
