import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { resolveMediaRoot, resolveSafeMediaPath } from "../../../adapters/sharp-media-storage";

const MIME_BY_EXT: Record<string, string> = {
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
};

export async function GET(
  req: Request,
  context: { params: Promise<{ key: string[] }> },
) {
  const rawUrl = req.url;
  if (rawUrl.includes("..") || /%2e%2e/i.test(rawUrl) || /%5c/i.test(rawUrl)) {
    return NextResponse.json({ error: "Đường dẫn không hợp lệ" }, { status: 400 });
  }

  const { key } = await context.params;
  const safePath = resolveSafeMediaPath(resolveMediaRoot(), key);
  if (!safePath) {
    return NextResponse.json({ error: "Đường dẫn không hợp lệ" }, { status: 400 });
  }

  const ext = path.extname(safePath).toLowerCase();
  const contentType = MIME_BY_EXT[ext];
  if (!contentType) {
    return NextResponse.json({ error: "Định dạng không hỗ trợ" }, { status: 400 });
  }

  let data: Buffer;
  try {
    data = await fs.readFile(safePath);
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") {
      return NextResponse.json({ error: "Không tìm thấy file" }, { status: 404 });
    }
    throw err;
  }

  return new NextResponse(new Uint8Array(data), {
    status: 200,
    headers: {
      "Content-Type": contentType,
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
