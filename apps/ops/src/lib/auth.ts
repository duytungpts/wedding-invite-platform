import crypto from "node:crypto";
import { cookies } from "next/headers";

export const OPS_SESSION_COOKIE = "ops_session";
const TTL_MS = 7 * 24 * 60 * 60 * 1000;

export function getOpsToken(): string {
  const token = process.env.OPS_ADMIN_TOKEN ?? "";
  if (token.length < 16) throw new Error("Đặt OPS_ADMIN_TOKEN dài ít nhất 16 ký tự");
  return token;
}

function hmac(secret: string, body: string): string {
  return crypto.createHmac("sha256", secret).update(body).digest("base64url");
}

function safeEqual(a: string, b: string): boolean {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  if (ba.length !== bb.length) return false;
  return crypto.timingSafeEqual(ba, bb);
}

export function verifyOpsPassword(candidate: string, expected = getOpsToken()): boolean {
  return candidate.length > 0 && safeEqual(candidate, expected);
}

export function signOpsSession(secret = getOpsToken(), nowMs = Date.now()): string {
  const payload = Buffer.from(JSON.stringify({ exp: nowMs + TTL_MS }), "utf8").toString("base64url");
  return `${payload}.${hmac(secret, payload)}`;
}

export function verifyOpsSession(
  token: string | undefined,
  secret = getOpsToken(),
  nowMs = Date.now(),
): boolean {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [payload, sig] = parts as [string, string];
  if (!safeEqual(sig, hmac(secret, payload))) return false;
  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as { exp?: number };
    return typeof parsed.exp === "number" && nowMs <= parsed.exp;
  } catch {
    return false;
  }
}

export async function isOpsAuthenticated(): Promise<boolean> {
  const store = await cookies();
  return verifyOpsSession(store.get(OPS_SESSION_COOKIE)?.value);
}
