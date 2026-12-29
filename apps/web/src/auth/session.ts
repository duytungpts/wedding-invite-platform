import { cookies } from "next/headers";
import { signToken, verifyToken } from "@wedding/core";

export const SESSION_COOKIE = "admin_session";

export function sessionSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (!secret) {
    throw new Error("Thiếu SESSION_SECRET (kiểm tra apps/web/.env.local)");
  }
  return secret;
}

export interface AdminSession {
  sub: string;
  email: string;
}

export async function getAdminSession(): Promise<AdminSession | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return verifyToken<AdminSession>(sessionSecret(), token);
}

export function newSessionToken(session: AdminSession): string {
  return signToken(sessionSecret(), session, 7 * 24 * 60 * 60 * 1000);
}

export function sessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    maxAge: 7 * 24 * 60 * 60,
    secure: process.env.NODE_ENV === "production",
  };
}
