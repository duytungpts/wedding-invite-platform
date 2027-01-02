import { createHash } from "node:crypto";

// Băm IP để giới hạn lượt gửi mà không lưu IP thô.
// Ưu tiên cf-connecting-ip (Cloudflare đặt). X-Forwarded-For do cổng vào Caddy đặt lại, khách không tự gửi được.
export function hashIp(request: { headers: { get(name: string): string | null } }): string {
  const secret = process.env.TOKEN_SECRET;
  if (!secret) {
    throw new Error("Thiếu TOKEN_SECRET");
  }
  const ip =
    request.headers.get("cf-connecting-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "local";
  return createHash("sha256").update(`${secret}:${ip}`).digest("hex").slice(0, 32);
}
