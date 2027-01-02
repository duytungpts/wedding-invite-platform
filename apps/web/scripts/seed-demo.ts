import { readFile } from "node:fs/promises";
import {
  AddGuests,
  AddInvitationMedia,
  AgencyProfile,
  BrandTokens,
  CreateAdminUser,
  CreateInvitation,
  emptyContent,
  PublishInvitation,
  SaveDraft,
  toPhotoAssets,
  type InvitationContent,
} from "@wedding/core";
import { generateOgImage } from "../src/adapters/og-image";
import { getContainer } from "../src/composition";
import { randomCode } from "../src/lib/code";
import { loadEnvLocal } from "./load-env";

// Dữ liệu để thử trên máy: một studio, tài khoản quản trị trong .env.local, một thiệp đã xuất bản.
// Chạy lại nhiều lần được: đã có thiệp thì không tạo thêm. Không dùng cho site thật.

const PHOTOS = new URL("../../../docs/UI-UX/assets/common/", import.meta.url);

async function main() {
  loadEnvLocal();
  const c = getContainer();
  const makeId = () => crypto.randomUUID();
  const agencyId = c.agencyId;

  await c.agencyProfile.save(
    AgencyProfile.from({
      agencyId,
      name: "An Nhiên Studio",
      logoKey: null,
      brand: BrandTokens.from("#a63d5f", "#221b1e"),
      hiddenTemplates: [],
      domain: null,
      contact: { phone: "0900 000 000", zalo: "0900 000 000", address: "12 Trần Phú, Hải Phòng", facebook: "" },
    }),
  );

  const { ADMIN_EMAIL: email, ADMIN_PASSWORD: password } = process.env;
  if (email && password && !(await c.adminUsers.findByEmail(email))) {
    await new CreateAdminUser({ users: c.adminUsers, hasher: c.hasher, makeId }).execute({ agencyId, email, password });
  }

  if ((await c.invitations.listForAdmin(agencyId)).length === 0) {
    const names = { brideName: "Thu Hà", groomName: "Đức Minh", weddingDate: "2027-03-20" };
    const { invitationId, slug } = await new CreateInvitation({ ...c, repo: c.invitations, makeId, makeCode: randomCode }).execute({
      agencyId,
      templateId: "khoi-mau",
      ...names,
    });
    const add = new AddInvitationMedia({ ...c, store: c.mediaStore, makeId, quotaBytes: 1e9 });
    const photos: InvitationContent["photos"] = [];
    for (const [file, role] of [["bia", "cover"], ["dau", "bride"], ["re", "groom"], ["ngang"], ["tran"], ["om"]] as const) {
      const asset = await add.execute({ invitationId, agencyId, buffer: await readFile(new URL(`sen-${file}.webp`, PHOTOS)) });
      photos.push(role ? { assetId: asset.id, role } : { assetId: asset.id });
    }
    const base = emptyContent({ bride: names.brideName, groom: names.groomName, weddingDate: names.weddingDate });
    const content: InvitationContent = {
      ...base,
      couple: {
        weddingDate: names.weddingDate,
        bride: { name: names.brideName, father: "Nguyễn Văn An", mother: "Trần Thị Bình" },
        groom: { name: names.groomName, father: "Lê Quang Dũng", mother: "Phạm Thu Lan" },
      },
      events: [{ label: "Lễ thành hôn", date: names.weddingDate, time: "11:00", venue: "Nhà hàng Hoa Sen", address: "25 Trần Phú, Hải Phòng" }],
      photos,
      gift: [{ bank: "Ngân hàng thử", number: "0000000000", holder: "NGUYEN THU HA" }],
      show: { countdown: true, wishes: true, studio: true },
    };
    const { revision } = await new SaveDraft({ ...c, repo: c.invitations }).execute({ invitationId, agencyId, baseRevision: 1, templateId: "khoi-mau", content });
    const assets = await c.mediaStore.listByInvitation(invitationId);
    const card = await new PublishInvitation({ ...c, repo: c.invitations, assets: async () => toPhotoAssets(assets) }).execute({ invitationId, agencyId, revision });
    await generateOgImage({ slug, card, cover: assets.find((a) => a.id === photos[0]!.assetId) ?? null });
    await new AddGuests({ ...c, repo: c.invitations, makeId, makeCode: randomCode }).execute({ invitationId, agencyId, names: ["Mai Anh", "Bác Hùng", "Cô Lan"] });
    console.log(`Đã tạo thiệp mẫu: /thiep/${slug}`);
    for (const g of await c.guests.list(invitationId)) console.log(`  ${g.name}: /thiep/${slug}?k=${g.key}`);
  } else {
    console.log("Đã có thiệp, không tạo thêm.");
  }
  await c.sql.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
