import { CleanUnusedMedia, PublishInvitation, toPhotoAssets, ValidationError } from "@wedding/core";
import { generateOgImage } from "@web/adapters/og-image";
import { adminRoute } from "@web/lib/api";

export const POST = adminRoute(async (req, id, c) => {
  const body = (await req.json().catch(() => null)) as { revision?: unknown } | null;
  if (typeof body?.revision !== "number") throw new ValidationError("Dữ liệu không hợp lệ");
  const publish = new PublishInvitation({ ...c, repo: c.invitations, assets: async (invId) => toPhotoAssets(await c.mediaStore.listByInvitation(invId)) });
  const card = await publish.execute({ invitationId: id, agencyId: c.agencyId, revision: body.revision });

  // Thiệp đã xuất bản xong. Ảnh chia sẻ hoặc việc dọn ảnh có lỗi thì ghi lại chứ không báo hỏng cho studio
  try {
    const [inv, assets] = await Promise.all([c.invitations.byId(id, c.agencyId), c.mediaStore.listByInvitation(id)]);
    const coverId = card.content.photos.find((p) => p.role === "cover")?.assetId;
    await generateOgImage({ slug: inv!.slug, card, cover: assets.find((a) => a.id === coverId) ?? null });
    await new CleanUnusedMedia({ ...c, store: c.mediaStore }).execute({ invitationId: id, agencyId: c.agencyId });
  } catch (err) {
    console.error("[sau-xuat-ban]", err);
  }
});
