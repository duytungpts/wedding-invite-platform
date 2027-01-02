import { readFileSync, writeFileSync } from "node:fs";
import {
  AgencyProfile,
  BrandTokens,
  CreateInvitation,
  EventInfo,
  PublishInvitation,
  SlugTakenError,
  getTemplateDef,
  parseInvitationConfig,
  signGuestLink,
} from "@wedding/core";
import { getContainer } from "../src/composition";

function loadEnvLocal() {
  try {
    const text = readFileSync(new URL("../.env.local", import.meta.url), "utf8");
    for (const line of text.split(/\r?\n/)) {
      const match = line.match(/^([A-Z0-9_]+)=(.*)$/);
      if (match && process.env[match[1]!] === undefined) {
        process.env[match[1]!] = match[2]!;
      }
    }
  } catch {
    // chưa có .env.local
  }
}

// Seed 3 thiệp demo (3 template) qua use cases — idempotent (slug tồn tại → bỏ qua tạo, vẫn in link).
async function main() {
  loadEnvLocal();
  const container = getContainer();
  const makeId = () => crypto.randomUUID();
  const guestLinks: string[] = [];

  // Đảm bảo agency_profile luôn có đúng 5/12 mẫu mặc định (idempotent cho E2E Review Focus 4)
  const existingProfile = await container.agencyProfile.get();
  await container.agencyProfile.save(
    AgencyProfile.from({
      agencyId: container.agencyId,
      name: existingProfile?.name ?? "Studio Thiệp Cưới Demo",
      logoKey: existingProfile?.logoKey ?? null,
      brand: existingProfile?.brand ?? BrandTokens.from("#a63d5f", "#221b1e"),
      enabledTemplates: ["classic", "modern", "korea", "floral", "vietnam"],
      domain: existingProfile?.domain ?? null,
    }),
  );

  const targets = [
    { slug: "minh-huong", templateId: "classic" },
    { slug: "minh-huong-modern", templateId: "modern" },
    { slug: "minh-huong-korea", templateId: "korea" },
    { slug: "demo-song-hy", templateId: "song-hy" },
    { slug: "demo-vogue", templateId: "vogue" },
    { slug: "demo-sage-arch", templateId: "sage-arch" },
    { slug: "demo-cinema-film", templateId: "cinema-film" },
    { slug: "demo-celestial", templateId: "celestial" },
  ];

  for (const target of targets) {
    const template = getTemplateDef(target.templateId)!;
    const create = new CreateInvitation({
      repo: container.invitations,
      makeId,
      license: container.license,
      clock: container.clock,
    });
    try {
      await create.execute({
        agencyId: container.agencyId,
        brideName: "Hương",
        groomName: "Minh",
        weddingDateIso: "2026-05-18",
        templateId: target.templateId,
        slugRaw: target.slug,
        defaultConfig: template.defaultConfig,
      });
      console.log(`Seed ${target.slug} OK`);
    } catch (err) {
      if (!(err instanceof SlugTakenError)) throw err;
      console.log(`${target.slug} đã tồn tại — cập nhật lại nội dung`);
    }

    // Luôn cập nhật nội dung + publish (idempotent, cả invitation đã tồn tại)
    const invitation = (await container.invitations.bySlug(target.slug, container.agencyId))!;
    invitation.replaceEvents([
      EventInfo.from("Lễ Vu Quy", "2026-05-18T08:00:00Z", "Nhà trai — 38 Võ Nguyên Giáp, Bắc Giang"),
      EventInfo.from("Lễ Tân Hôn", "2026-05-18T11:00:00Z", "Nhà gái — Trung tâm hội nghị Hoa Sen"),
    ]);
    invitation.addGuests(["Bác Hùng", "Cô Ba", "Chú Tùng"], makeId);
    invitation.config = parseInvitationConfig({
      theme: invitation.config.theme,
      musicKey: null,
      sections: [
        { kind: "hero", title: "Minh & Hương", subtitle: "Trân trọng kính mời", coverImage: "https://placehold.co/1080x1620" },
        { kind: "couple-info", brideName: "Hương", groomName: "Minh", intro: "Với niềm vui này, chúng tôi trân trọng kính mời bạn đến chung vui trong ngày trọng đại của hai chúng tôi." },
        { kind: "events", heading: "Thời gian & địa điểm" },
        { kind: "story", heading: "Câu chuyện của hai bạn", paragraphs: ["Chúng tôi gặp nhau vào một chiều mưa.", "Và từ đó, mọi ngày đều đáng để chờ đợi."] },
        { kind: "gallery", images: ["https://placehold.co/600x800", "https://placehold.co/600x800?text=2"] },
        { kind: "wishes", heading: "Lời chúc" },
        { kind: "rsvp", heading: "Xác nhận tham dự" },
      ],
    });
    await container.invitations.save(invitation);
    if (invitation.status !== "published") {
      await new PublishInvitation({
        repo: container.invitations,
        clock: container.clock,
        license: container.license,
      }).execute({
        invitationId: invitation.id,
        agencyId: container.agencyId,
      });
    }

    for (const g of invitation.guests.slice(0, 1)) {
      const token = signGuestLink(container.guestSecret, {
        invitationId: invitation.id,
        guestId: g.id,
        name: g.displayName,
      });
      const link = `/thiep/${target.slug}?g=${token}`;
      guestLinks.push(link);
      console.log(`  ${target.slug} guest link: ${link}`);
    }
  }

  writeFileSync(new URL("../.seed-links.txt", import.meta.url), guestLinks.join("\n"), "utf8");
  await container.sql.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
