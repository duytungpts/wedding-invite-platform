import { describe, expect, it } from "vitest";
import { Couple, Invitation } from "../invitation/entities";
import type { InvitationConfig } from "../shared-kernel/template-config.schema";
import { NotFoundError, PolicyBlockedError } from "../invitation/errors";
import { EventInfo, Slug, WeddingDate } from "../invitation/value-objects";
import {
  FixedClock,
  InMemoryInvitationRepository,
  InMemoryMediaStore,
  makeSequentialIdFactory,
  StaticLicenseVerifier,
} from "../testing/in-memory";
import { AddInvitationMedia, QuotaExceededError, ValidationError } from "./use-cases";

const clock = new FixedClock(new Date("2026-04-01T09:00:00Z"));
const config: InvitationConfig = {
  theme: { primary: "#a63d5f", secondary: "#111111", fontTitle: "T", fontBody: "B" },
  musicKey: null,
  sections: [{ kind: "hero", title: "", subtitle: "", coverImage: "https://example.com/c.jpg" }],
};

async function seedInvitation() {
  const repo = new InMemoryInvitationRepository();
  const inv = Invitation.create({
    id: "inv-1",
    agencyId: "local",
    couple: new Couple({ id: "c-1", agencyId: "local", brideName: "Hương", groomName: "Minh", weddingDate: WeddingDate.from("2026-05-18") }),
    slug: Slug.from("minh-huong"),
    templateId: "classic",
    config,
  });
  inv.replaceEvents([EventInfo.from("Lễ Vu Quy", "2026-05-18T08:00:00Z", "Nhà trai")]);
  await repo.save(inv);
  return repo;
}

function makeDeps(repo = new InMemoryInvitationRepository(), quotaBytes = 1024 * 1024) {
  return {
    store: new InMemoryMediaStore(),
    invitations: repo,
    license: new StaticLicenseVerifier("active"),
    clock,
    makeId: makeSequentialIdFactory(),
    quotaBytes,
  };
}

const pngBuffer = Buffer.from("89504e47", "hex");

describe("AddInvitationMedia", () => {
  it("upload hợp lệ → asset có variants + gắn đúng invitation", async () => {
    const repo = await seedInvitation();
    const uc = new AddInvitationMedia(makeDeps(repo));
    const asset = await uc.execute({ invitationId: "inv-1", agencyId: "local", buffer: pngBuffer, mime: "image/png" });
    expect(asset.invitationId).toBe("inv-1");
    expect(asset.variants.length).toBeGreaterThan(0);
    const all = await uc["deps"].store.listByInvitation("inv-1");
    expect(all).toHaveLength(1);
  });

  it("vượt quota → QuotaExceededError kèm usedBytes/quotaBytes, không ghi file (Review Focus 1)", async () => {
    const repo = await seedInvitation();
    const deps = makeDeps(repo, 10); // quota 10 bytes
    const uc = new AddInvitationMedia(deps);
    await expect(
      uc.execute({ invitationId: "inv-1", agencyId: "local", buffer: Buffer.alloc(100), mime: "image/png" }),
    ).rejects.toThrow(QuotaExceededError);
    expect(await deps.store.totalBytes()).toBe(0);
  });

  it("mime không phải ảnh → ValidationError", async () => {
    const repo = await seedInvitation();
    const uc = new AddInvitationMedia(makeDeps(repo));
    await expect(
      uc.execute({ invitationId: "inv-1", agencyId: "local", buffer: pngBuffer, mime: "text/plain" }),
    ).rejects.toThrow(ValidationError);
  });

  it("invitation không tồn tại → NotFoundError", async () => {
    const uc = new AddInvitationMedia(makeDeps());
    await expect(
      uc.execute({ invitationId: "khong-co", agencyId: "local", buffer: pngBuffer, mime: "image/png" }),
    ).rejects.toThrow(NotFoundError);
  });

  it("lapsed → PolicyBlockedError", async () => {
    const repo = await seedInvitation();
    const deps = makeDeps(repo);
    deps.license = new StaticLicenseVerifier("lapsed");
    const uc = new AddInvitationMedia(deps);
    await expect(
      uc.execute({ invitationId: "inv-1", agencyId: "local", buffer: pngBuffer, mime: "image/png" }),
    ).rejects.toThrow(PolicyBlockedError);
  });
});
