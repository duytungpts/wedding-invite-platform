import { describe, expect, it } from "vitest";
import { Couple, Invitation } from "./entities";
import { PolicyBlockedError } from "./errors";
import { EventInfo, Slug, WeddingDate } from "./value-objects";
import {
  COUPLE_LINK_TTL_MS,
  CoupleLinkInvalidError,
  CreateCoupleEditLink,
  UpdateInvitationContent,
  VerifyCoupleEditLink,
} from "./couple-link";
import {
  FixedClock,
  InMemoryInvitationRepository,
  StaticLicenseVerifier,
} from "../testing/in-memory";

const SECRET = "test-couple-link-secret";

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
      theme: { primary: "#a63d5f", secondary: "#3d2b2e", fontTitle: "Georgia", fontBody: "sans-serif" },
      musicKey: "piano-romance.mp3",
      sections: [
        { kind: "hero", title: "Cũ", subtitle: "Phụ cũ", coverImage: "https://example.com/c.jpg" },
        { kind: "couple-info", brideName: "Hương", groomName: "Minh", intro: "Giới thiệu cũ" },
        { kind: "events", heading: "Thời gian" },
      ],
    },
  });
  inv.replaceEvents([EventInfo.from("Lễ Vu Quy", "2026-05-18T08:00:00Z", "Nhà trai")]);
  await repo.save(inv);
  return repo;
}

describe("Couple Magic Link (F4 — Review Focus 2 & 3)", () => {
  it("tạo link → verify → update chỉ đổi trường whitelist, giữ nguyên events/status/couple", async () => {
    const repo = await seedRepo();
    const clock = new FixedClock(new Date("2026-04-01T09:00:00Z"));
    const create = new CreateCoupleEditLink({
      repo,
      license: new StaticLicenseVerifier("active"),
      clock,
      guestSecret: SECRET,
    });

    const { token, url } = await create.execute({ invitationId: "inv-1", agencyId: "local" });
    expect(url).toBe(`/sua/${token}`);

    const verify = new VerifyCoupleEditLink({ repo, clock, guestSecret: SECRET });
    const found = await verify.execute({ token });
    expect(found?.id).toBe("inv-1");

    const update = new UpdateInvitationContent({ repo, clock, guestSecret: SECRET });
    await update.execute({
      token,
      updates: {
        heroTitle: "Minh & Hương 2026",
        heroSubtitle: "Kính mời dự tiệc",
        intro: "Lời chào mới từ cặp đôi",
        storyHeading: "Chuyện tình",
        storyText: "Đoạn 1\nĐoạn 2",
        galleryImages: ["/media/local/inv-1/photo-1600.webp"],
      },
    });

    const updated = (await repo.byId("inv-1", "local"))!;
    expect(updated.status).toBe("draft");
    expect(updated.events).toHaveLength(1);
    expect(updated.events[0]!.fields.location).toBe("Nhà trai");
    expect(updated.couple.brideName).toBe("Hương");
    expect(updated.couple.groomName).toBe("Minh");
    expect(updated.config.musicKey).toBe("piano-romance.mp3");

    const hero = updated.config.sections.find((s) => s.kind === "hero");
    expect(hero && hero.kind === "hero" ? hero.title : "").toBe("Minh & Hương 2026");
    const intro = updated.config.sections.find((s) => s.kind === "couple-info");
    expect(intro && intro.kind === "couple-info" ? intro.intro : "").toBe("Lời chào mới từ cặp đôi");
    const story = updated.config.sections.find((s) => s.kind === "story");
    expect(story && story.kind === "story" ? story.paragraphs : []).toEqual(["Đoạn 1", "Đoạn 2"]);
    const gallery = updated.config.sections.find((s) => s.kind === "gallery");
    expect(gallery && gallery.kind === "gallery" ? gallery.images : []).toEqual([
      "/media/local/inv-1/photo-1600.webp",
    ]);
  });

  it("token sai hoặc hết hạn (> 30 ngày) → CoupleLinkInvalidError & verify trả null", async () => {
    const repo = await seedRepo();
    const clock = new FixedClock(new Date("2026-04-01T09:00:00Z"));
    const create = new CreateCoupleEditLink({
      repo,
      license: new StaticLicenseVerifier("active"),
      clock,
      guestSecret: SECRET,
    });
    const { token } = await create.execute({ invitationId: "inv-1", agencyId: "local" });

    const update = new UpdateInvitationContent({ repo, clock, guestSecret: SECRET });
    await expect(update.execute({ token: "sai-token", updates: { intro: "x" } })).rejects.toThrow(
      CoupleLinkInvalidError,
    );

    // Advance past 30 days
    clock.setTo(new Date(clock.now().getTime() + COUPLE_LINK_TTL_MS + 1000));
    const verify = new VerifyCoupleEditLink({ repo, clock, guestSecret: SECRET });
    expect(await verify.execute({ token })).toBeNull();
    await expect(update.execute({ token, updates: { intro: "x" } })).rejects.toThrow(
      CoupleLinkInvalidError,
    );
  });

  it("admin lapsed → không tạo được magic link (PolicyBlockedError)", async () => {
    const repo = await seedRepo();
    const clock = new FixedClock(new Date("2026-04-01T09:00:00Z"));
    const create = new CreateCoupleEditLink({
      repo,
      license: new StaticLicenseVerifier("lapsed"),
      clock,
      guestSecret: SECRET,
    });
    await expect(create.execute({ invitationId: "inv-1", agencyId: "local" })).rejects.toThrow(
      PolicyBlockedError,
    );
  });
});
