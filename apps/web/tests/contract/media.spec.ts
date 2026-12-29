import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import sharp from "sharp";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  AddInvitationMedia,
  Couple,
  EventInfo,
  Invitation,
  QuotaExceededError,
  Slug,
  WeddingDate,
} from "@wedding/core";
import {
  FixedClock,
  InMemoryInvitationRepository,
  makeSequentialIdFactory,
  StaticLicenseVerifier,
} from "@wedding/core/testing";
import { resolveSafeMediaPath, SharpMediaStorage } from "@web/adapters/sharp-media-storage";
import { GET as serveMedia } from "@web/app/media/[...key]/route";

describe("SharpMediaStorage & media serve route", () => {
  let tmpDir: string;
  let prevMediaDir: string | undefined;

  beforeEach(async () => {
    tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "wedding-media-"));
    prevMediaDir = process.env.MEDIA_DIR;
    process.env.MEDIA_DIR = tmpDir;
  });

  afterEach(async () => {
    if (prevMediaDir === undefined) delete process.env.MEDIA_DIR;
    else process.env.MEDIA_DIR = prevMediaDir;
    await fs.rm(tmpDir, { recursive: true, force: true });
  });

  async function makePng(width = 64, height = 64): Promise<Buffer> {
    return sharp({
      create: { width, height, channels: 4, background: { r: 210, g: 80, b: 110, alpha: 1 } },
    })
      .png()
      .toBuffer();
  }

  async function seedRepo() {
    const repo = new InMemoryInvitationRepository();
    const inv = Invitation.create({
      id: "inv-1",
      agencyId: "local",
      couple: new Couple({
        id: "c-1",
        agencyId: "local",
        brideName: "Hương",
        groomName: "Minh",
        weddingDate: WeddingDate.from("2026-05-18"),
      }),
      slug: Slug.from("minh-huong"),
      templateId: "classic",
      config: {
        theme: { primary: "#a63d5f", secondary: "#111111", fontTitle: "T", fontBody: "B" },
        musicKey: null,
        sections: [{ kind: "hero", title: "", subtitle: "", coverImage: "https://example.com/c.jpg" }],
      },
    });
    inv.replaceEvents([EventInfo.from("Lễ Vu Quy", "2026-05-18T08:00:00Z", "Nhà trai")]);
    await repo.save(inv);
    return repo;
  }

  it("upload PNG thật → tạo variants webp trên disk, serve route trả 200 immutable", async () => {
    const repo = await seedRepo();
    const store = new SharpMediaStorage(tmpDir, "local");
    const uc = new AddInvitationMedia({
      store,
      invitations: repo,
      license: new StaticLicenseVerifier("active"),
      clock: new FixedClock(new Date("2026-04-01T09:00:00Z")),
      makeId: makeSequentialIdFactory(),
      quotaBytes: 5 * 1024 * 1024,
    });

    const png = await makePng(800, 600);
    const asset = await uc.execute({
      invitationId: "inv-1",
      agencyId: "local",
      buffer: png,
      mime: "image/png",
    });

    expect(asset.variants).toHaveLength(2);
    expect(await store.totalBytes()).toBeGreaterThan(0);

    const largeKey = asset.variants[0]!.key;
    const diskPath = path.join(tmpDir, largeKey);
    const stat = await fs.stat(diskPath);
    expect(stat.size).toBeGreaterThan(0);

    const res = await serveMedia(new Request(`http://localhost/media/${largeKey}`), {
      params: Promise.resolve({ key: largeKey.split("/") }),
    });
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toBe("image/webp");
    expect(res.headers.get("cache-control")).toContain("immutable");

    // Delete asset cleans up disk
    const deleted = await store.delete("inv-1", asset.id);
    expect(deleted).toBe(true);
    expect(await store.listByInvitation("inv-1")).toHaveLength(0);
    expect(await store.totalBytes()).toBe(0);
  });

  it("chặn path traversal ..%2F..%2F.env.local → 400 (Review Focus 6)", async () => {
    expect(resolveSafeMediaPath(tmpDir, ["..", "..", ".env.local"])).toBeNull();
    expect(resolveSafeMediaPath(tmpDir, ["local", "..", ".env.local"])).toBeNull();

    const res = await serveMedia(new Request("http://localhost/media/..%2F..%2F.env.local"), {
      params: Promise.resolve({ key: ["..", "..", ".env.local"] }),
    });
    expect(res.status).toBe(400);
  });

  it("quota nhỏ → QuotaExceededError, không ghi file rác (Review Focus 1)", async () => {
    const repo = await seedRepo();
    const store = new SharpMediaStorage(tmpDir, "local");
    const uc = new AddInvitationMedia({
      store,
      invitations: repo,
      license: new StaticLicenseVerifier("active"),
      clock: new FixedClock(new Date("2026-04-01T09:00:00Z")),
      makeId: makeSequentialIdFactory(),
      quotaBytes: 50,
    });

    const png = await makePng(200, 200);
    await expect(
      uc.execute({ invitationId: "inv-1", agencyId: "local", buffer: png, mime: "image/png" }),
    ).rejects.toThrow(QuotaExceededError);
    expect(await store.totalBytes()).toBe(0);
  });
});
