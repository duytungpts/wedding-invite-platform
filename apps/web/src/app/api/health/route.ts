import { NextResponse } from "next/server";
import { hasDesign } from "@wedding/templates";
import { getContainer } from "@web/composition";

export const dynamic = "force-dynamic";

export async function GET() {
  const started = Date.now();
  try {
    const c = getContainer();
    await c.sql`SELECT 1`;
    const license = await c.license.status();
    // Thiệp nào dùng mẫu không có trong bản cài này thì khách sẽ thấy trang lỗi, nên chặn ngay lúc cập nhật
    const used = await c.sql<{ key: string }[]>`
      select distinct template_id as key from invitations
      union select distinct published->>'templateKey' from invitations where published is not null`;
    const missing = used.map((r) => r.key).filter((key) => !hasDesign(key));
    if (missing.length) {
      return NextResponse.json({ ok: false, db: "ok", missingTemplates: missing }, { status: 503 });
    }
    return NextResponse.json(
      {
        ok: true,
        db: "ok",
        license,
        latencyMs: Date.now() - started,
      },
      { status: 200 },
    );
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        db: "error",
        error: err instanceof Error ? err.message : "unknown",
      },
      { status: 503 },
    );
  }
}
