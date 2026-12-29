import { NextResponse } from "next/server";
import { z } from "zod";
import { InvalidCredentialsError, LoginAdmin } from "@wedding/core";
import { getContainer } from "@web/composition";
import { SESSION_COOKIE, sessionCookieOptions, sessionSecret } from "@web/auth/session";

const BodySchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function POST(request: Request) {
  const parsed = BodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Dữ liệu không hợp lệ" }, { status: 400 });
  }
  const container = getContainer();
  const login = new LoginAdmin({
    users: container.adminUsers,
    hasher: container.hasher,
    clock: container.clock,
    sessionSecret: sessionSecret(),
  });
  let token: string;
  try {
    ({ token } = await login.execute(parsed.data));
  } catch (err) {
    if (err instanceof InvalidCredentialsError) {
      return NextResponse.json({ error: err.message }, { status: 401 });
    }
    throw err;
  }
  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE, token, sessionCookieOptions());
  return response;
}
