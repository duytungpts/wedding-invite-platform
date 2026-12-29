import { describe, expect, it } from "vitest";
import { AccessPolicy } from "../licensing/policy";
import { PolicyBlockedError } from "./errors";
import {
  FixedClock,
  InMemoryInvitationRepository,
  makeSequentialIdFactory,
  StaticLicenseVerifier,
} from "../testing/in-memory";
import { EventInfo } from "./value-objects";
import { CreateInvitation, GetPublicInvitation, NotFoundError, PublishInvitation, SlugTakenError } from "./use-cases";
import { getTemplateDef } from "../shared-kernel/template-registry";

const clock = new FixedClock(new Date("2026-01-05T00:00:00Z"));

function makeDeps() {
  const repo = new InMemoryInvitationRepository();
  const makeId = makeSequentialIdFactory();
  const license = new StaticLicenseVerifier("active");
  return { repo, makeId, license, clock };
}

describe("CreateInvitation (license enforcement — C2)", () => {
  it("lapsed → PolicyBlockedError, không tạo thiệp", async () => {
    const { repo, makeId } = makeDeps();
    const uc = new CreateInvitation({
      repo,
      makeId,
      license: new StaticLicenseVerifier("lapsed"),
      clock,
    });
    await expect(
      uc.execute({
        agencyId: "local",
        brideName: "A",
        groomName: "B",
        weddingDateIso: "2026-05-18",
        templateId: "classic",
        slugRaw: "a-b",
        defaultConfig: getTemplateDef("classic")!.defaultConfig,
      }),
    ).rejects.toThrow(PolicyBlockedError);
    expect(await repo.slugExists("a-b", "local")).toBe(false);
  });
});

describe("CreateInvitation", () => {
  it("tạo draft mới, truy được qua bySlug", async () => {
    const { repo, makeId } = makeDeps();
    const uc = new CreateInvitation({ repo, makeId, license: new StaticLicenseVerifier("active"), clock });
    const { invitationId } = await uc.execute({
      agencyId: "local",
      brideName: "Hương",
      groomName: "Minh",
      weddingDateIso: "2026-05-18",
      templateId: "classic",
      slugRaw: "Minh Hương",
      defaultConfig: getTemplateDef("classic")!.defaultConfig,
    });
    const saved = await repo.bySlug("minh-huong", "local");
    expect(saved?.id).toBe(invitationId);
    expect(saved?.status).toBe("draft");
  });

  it("slug trùng → SlugTakenError", async () => {
    const { repo, makeId } = makeDeps();
    const uc = new CreateInvitation({ repo, makeId, license: new StaticLicenseVerifier("active"), clock });
    const input = {
      agencyId: "local",
      brideName: "Hương",
      groomName: "Minh",
      weddingDateIso: "2026-05-18",
      templateId: "classic",
      slugRaw: "minh-huong",
      defaultConfig: getTemplateDef("classic")!.defaultConfig,
    };
    await uc.execute(input);
    await expect(uc.execute(input)).rejects.toThrow(SlugTakenError);
  });

  it("templateId lạ → UnknownTemplateError", async () => {
    const { repo, makeId } = makeDeps();
    const uc = new CreateInvitation({ repo, makeId, license: new StaticLicenseVerifier("active"), clock });
    await expect(
      uc.execute({
        agencyId: "local",
        brideName: "A",
        groomName: "B",
        weddingDateIso: "2026-05-18",
        templateId: "khong-ton-tai",
        slugRaw: "a-b",
        defaultConfig: getTemplateDef("classic")!.defaultConfig,
      }),
    ).rejects.toThrow(/Template/);
  });
});

describe("PublishInvitation", () => {
  it("invitation không tồn tại → NotFoundError", async () => {
    const { repo } = makeDeps();
    const uc = new PublishInvitation({ repo, clock, license: new StaticLicenseVerifier("active") });
    await expect(uc.execute({ invitationId: "nope", agencyId: "local" })).rejects.toThrow(NotFoundError);
  });

  it("lapsed → PolicyBlockedError (C2)", async () => {
    const { repo, makeId } = makeDeps();
    const create = new CreateInvitation({ repo, makeId, license: new StaticLicenseVerifier("active"), clock });
    const { invitationId } = await create.execute({
      agencyId: "local", brideName: "Hương", groomName: "Minh",
      weddingDateIso: "2026-05-18", templateId: "classic", slugRaw: "lap-con",
      defaultConfig: getTemplateDef("classic")!.defaultConfig,
    });
    const inv = (await repo.byId(invitationId, "local"))!;
    inv.replaceEvents([EventInfo.from("Lễ", "2026-05-18T08:00:00Z", "Nhà trai")]);
    await repo.save(inv);
    const publish = new PublishInvitation({ repo, clock, license: new StaticLicenseVerifier("lapsed") });
    await expect(publish.execute({ invitationId, agencyId: "local" })).rejects.toThrow(PolicyBlockedError);
  });

  it("publish thành công sau khi thêm event", async () => {
    const { repo, makeId } = makeDeps();
    const create = new CreateInvitation({ repo, makeId, license: new StaticLicenseVerifier("active"), clock });
    const { invitationId } = await create.execute({
      agencyId: "local", brideName: "Hương", groomName: "Minh",
      weddingDateIso: "2026-05-18", templateId: "classic", slugRaw: "minh-huong",
      defaultConfig: getTemplateDef("classic")!.defaultConfig,
    });
    const inv = (await repo.byId(invitationId, "local"))!;
    inv.replaceEvents([EventInfo.from("Lễ Vu Quy", "2026-05-18T08:00:00Z", "Nhà trai")]);
    await repo.save(inv);

    const publish = new PublishInvitation({ repo, clock, license: new StaticLicenseVerifier("active") });
    await publish.execute({ invitationId, agencyId: "local" });
    expect((await repo.byId(invitationId, "local"))?.status).toBe("published");
  });
});

describe("GetPublicInvitation", () => {
  async function seedPublished() {
    const { repo, makeId } = makeDeps();
    const create = new CreateInvitation({ repo, makeId, license: new StaticLicenseVerifier("active"), clock });
    const { invitationId } = await create.execute({
      agencyId: "local", brideName: "Hương", groomName: "Minh",
      weddingDateIso: "2026-05-18", templateId: "classic", slugRaw: "minh-huong",
      defaultConfig: getTemplateDef("classic")!.defaultConfig,
    });
    const inv = (await repo.byId(invitationId, "local"))!;
    inv.replaceEvents([EventInfo.from("Lễ Vu Quy", "2026-05-18T08:00:00Z", "Nhà trai")]);
    await repo.save(inv);
    await new PublishInvitation({ repo, clock, license: new StaticLicenseVerifier("active") }).execute({ invitationId, agencyId: "local" });
    return repo;
  }

  it("draft → null", async () => {
    const repo = new InMemoryInvitationRepository();
    const uc = new GetPublicInvitation({ repo, license: new StaticLicenseVerifier("active"), clock });
    expect(await uc.execute({ slug: "chua-co", agencyId: "local" })).toBeNull();
  });

  it("published + active → trả invitation + decision đủ quyền", async () => {
    const repo = await seedPublished();
    const uc = new GetPublicInvitation({ repo, license: new StaticLicenseVerifier("active"), clock });
    const result = await uc.execute({ slug: "minh-huong", agencyId: "local" });
    expect(result?.invitation.couple.brideName).toBe("Hương");
    expect(result?.decision).toEqual(AccessPolicy.decide("active", clock.now(), null));
    expect(result?.decision.publicRespond).toBe(true);
  });

  it("published + lapsed + lễ tương lai → vẫn publicRespond, banner bật (Review Focus 5)", async () => {
    const repo = await seedPublished();
    const uc = new GetPublicInvitation({ repo, license: new StaticLicenseVerifier("lapsed"), clock });
    const result = await uc.execute({ slug: "minh-huong", agencyId: "local" });
    expect(result?.decision.publicRespond).toBe(true);
    expect(result?.decision.marketingBanner).toBe(true);
    expect(result?.decision.adminWrite).toBe(false);
  });
});
