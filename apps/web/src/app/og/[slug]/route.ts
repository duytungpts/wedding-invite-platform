import fs from "node:fs/promises";
import { NextResponse } from "next/server";
import { resolveOgImagePath } from "../../../adapters/og-image";

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;
  const filePath = resolveOgImagePath(slug);
  if (!filePath) {
    return NextResponse.json({ error: "Slug không hợp lệ" }, { status: 400 });
  }
  let data: Buffer;
  try {
    data = await fs.readFile(filePath);
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") {
      return NextResponse.json({ error: "Chưa có ảnh chia sẻ" }, { status: 404 });
    }
    throw err;
  }
  return new NextResponse(new Uint8Array(data), {
    status: 200,
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "public, max-age=3600",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
