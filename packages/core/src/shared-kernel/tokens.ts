import { createHmac, timingSafeEqual } from "node:crypto";

// Token dạng self-contained: base64url(JSON{p, exp}).base64url(HMAC-SHA256(body))
// Dùng cho: guest link (?g=), admin session cookie, license key. Không phụ thuộc framework.

interface Envelope<T> {
  p: T;
  exp: number | null;
}

function toBase64Url(input: string): string {
  return Buffer.from(input, "utf8").toString("base64url");
}

function hmac(secret: string, body: string): string {
  return createHmac("sha256", secret).update(body).digest("base64url");
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

export function signToken<T>(secret: string, payload: T, ttlMs?: number, nowMs = Date.now()): string {
  const body: Envelope<T> = {
    p: payload,
    exp: ttlMs === undefined ? null : nowMs + ttlMs,
  };
  const encoded = toBase64Url(JSON.stringify(body));
  return `${encoded}.${hmac(secret, encoded)}`;
}

export function verifyToken<T>(secret: string, token: string, nowMs = Date.now()): T | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts as [string, string];
  if (!safeEqual(sig, hmac(secret, encoded))) return null;
  let envelope: Envelope<T>;
  try {
    envelope = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as Envelope<T>;
  } catch {
    return null;
  }
  if (envelope.exp !== null && nowMs > envelope.exp) return null;
  return envelope.p;
}

export interface GuestLinkPayload {
  invitationId: string;
  guestId: string;
  name: string;
}

export function signGuestLink(secret: string, payload: GuestLinkPayload): string {
  return signToken(secret, payload);
}

export function verifyGuestLink(secret: string, token: string): GuestLinkPayload | null {
  return verifyToken<GuestLinkPayload>(secret, token);
}
