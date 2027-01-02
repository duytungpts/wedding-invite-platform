import { AddInvitationMedia, RemoveInvitationMedia, ValidationError } from "@wedding/core";
import { getQuotaBytes } from "@web/adapters/sharp-media-storage";
import { adminRoute } from "@web/lib/api";
import { toEditorPhoto } from "@web/lib/editor-photo";

export const POST = adminRoute(async (req, id, c) => {
  const file = (await req.formData().catch(() => null))?.get("file");
  if (!(file instanceof File)) throw new ValidationError("Thiếu tệp ảnh");
  const quotaBytes = (await c.license.entitlements()).quotaBytes ?? getQuotaBytes();
  const asset = await new AddInvitationMedia({ ...c, store: c.mediaStore, makeId: () => crypto.randomUUID(), quotaBytes }).execute({
    invitationId: id,
    agencyId: c.agencyId,
    buffer: Buffer.from(await file.arrayBuffer()),
  });
  return { photo: toEditorPhoto(asset) };
});

export const DELETE = adminRoute(async (req, id, c) => {
  const assetId = new URL(req.url).searchParams.get("assetId") ?? "";
  await new RemoveInvitationMedia({ ...c, store: c.mediaStore }).execute({ invitationId: id, agencyId: c.agencyId, assetId });
});
