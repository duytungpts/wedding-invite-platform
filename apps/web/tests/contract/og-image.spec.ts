import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { Couple, EventInfo, Invitation, Slug, WeddingDate } from "@wedding/core";
import { generateOgImage, hasOgImage } from "@web/adapters/og-image";
import { GET as serveOg } from "@web/app/og/[slug]/route";

describe("OG-image composite & /og/[slug] route (Review Focus 5)", () => {
  let tmpDir: string;
  let prevMediaDir: string | undefined;

  beforeEach(async () => {
    tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "wedding-og-"));
    prevMediaDir = process.env.MEDIA_DIR;
    process.env.MEDIA_DIR = tmpDir;
  });

  afterEach(async () => {
    if (prevMediaDir === undefined) delete process.env.MEDIA_DIR;
    else process.env.MEDIA_DIR = prevMediaDir;
    await fs.rm(tmpDir, { recursive: true, force: true });
  });

  it("tạo og-image 1200x630 PNG > 5KB và route /og/[slug] trả 200 image/png", async () => {
    const inv = Invitation.create({
      id: "inv-og-1",
      agencyId: "local",
      couple: new Couple({
        id: "c-og-1",
        agencyId: "local",
        brideName: "Hương",
        groomName: "Minh",
        weddingDate: WeddingDate.from("2026-05-18"),
      }),
      slug: Slug.from("minh-huong"),
      templateId: "classic",
      config: {
        theme: { primary: "#8b3a4c", secondary: "#24191e", fontTitle: "Georgia", fontBody: "sans-serif" },
        musicKey: null,
        sections: [{ kind: "hero", title: "Minh & Hương", subtitle: "", coverImage: "https://example.com/c.jpg" }],
      },
    });
    inv.replaceEvents([EventInfo.from("Lễ Vu Quy", "2026-05-18T08:00:00Z", "Nhà trai")]);

    const key = await generateOgImage({ invitation: inv, rootDir: tmpDir });
    expect(key).toBe("og/minh-huong.png");
    expect(await hasOgImage("minh-huong", tmpDir)).toBe(true);

    const res = await serveOg(new Request("http://localhost/og/minh-huong"), {
      params: Promise.resolve({ slug: "minh-huong" }),
    });
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toBe("image/png");
    const buf = Buffer.from(await res.arrayBuffer());
    expect(buf.length).toBeGreaterThan(5000);
  });

  it("slug chưa có og-image → 404", async () => {
    const res = await serveOg(new Request("http://localhost/og/chua-co"), {
      params: Promise.resolve({ slug: "chua-co" }),
    });
    expect(res.status).toBe(404);
  });
});
