import { CreateInvitation, EventInfo, getTemplateDef, PublishInvitation } from "@wedding/core";
import { getContainer } from "../src/composition";

// Từ apps/web, chạy node --env-file=.env.local --import tsx scripts/seed-red-vow.ts
const container = getContainer();
const { agencyId, clock, license, invitations: repo } = container;
const slug = "demo-red-vow";

try {
  if (!(await repo.slugExists(slug, agencyId))) {
    const config = structuredClone(getTemplateDef("red-vow")!.defaultConfig);
    const groomName = "Minh Quân";
    const brideName = "Ngọc Anh";
    const couple = config.sections.find((s) => s.kind === "couple-info")!;
    Object.assign(couple, {
      groomName, brideName,
      groomParents: "Ông Nguyễn Văn Minh\nBà Trần Thu Hà",
      brideParents: "Ông Lê Quốc Huy\nBà Phạm Mai Lan",
    });
    config.sections.push({
      kind: "story",
      heading: "Chuyện chúng mình",
      paragraphs: [
        "Lần đầu hẹn nhau, trời mưa đến mức cả hai phải ngồi ở quán cà phê tới giờ đóng cửa. Sau này Quân mới kể, hôm ấy trong cốp xe có sẵn hai chiếc áo mưa.",
        "Từ buổi hẹn ấy đến hôm nay, chúng mình vẫn thích nhất những ngày được ngồi cạnh nhau thật lâu.",
      ],
    });
    const { invitationId } = await new CreateInvitation({ repo, clock, license, makeId: () => crypto.randomUUID() }).execute({
      agencyId, groomName, brideName, weddingDateIso: "2027-11-14", slugRaw: slug, templateId: "red-vow", defaultConfig: config,
    });
    const invitation = (await repo.byId(invitationId, agencyId))!;
    invitation.replaceEvents([
      EventInfo.from("Tiệc mừng lễ thành hôn", "2027-11-14T11:30:00+07:00", "Trung tâm Hội nghị Quốc gia, 57 Phạm Hùng, Hà Nội"),
    ]);
    await repo.save(invitation);
    await new PublishInvitation({ repo, clock, license }).execute({ invitationId, agencyId });
  }
  console.log(`/thiep/${slug}`);
} finally {
  await container.sql.end();
}
