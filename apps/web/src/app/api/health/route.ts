import { NextResponse } from "next/server";
import { getContainer } from "@web/composition";

export const dynamic = "force-dynamic";

export async function GET() {
  const started = Date.now();
  try {
    const c = getContainer();
    await c.sql`SELECT 1`;
    const license = await c.license.status();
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
