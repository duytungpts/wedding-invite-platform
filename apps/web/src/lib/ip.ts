import { createHash } from "node:crypto";

// Băm IP để rate-limit mà không lưu IP thô (quyền riêng tư + đủ để chặn burst).
// Ưu tiên cf-connecting-ip (Cloudflare đặt, client không xoá được); XFF chỉ là fallback
// khi có trusted proxy — client tự gửi được XFF nên kẻ spam có thể xoay bucket (I2).
export function hashIp(request: Request): string {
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

