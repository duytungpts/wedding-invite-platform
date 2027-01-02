import type { AgencyId } from "../shared-kernel/ids";
import { MAX_PHOTOS } from "../shared-kernel/content.schema";
import type { PhotoAsset } from "../card/compose";
import { assertAdminWrite } from "../licensing/policy";
import type { LicenseVerifier } from "../licensing/ports";
import type { Clock, IdFactory } from "../shared/ports";
import { usedAssetIds, type Invitation } from "../invitation/entities";
import { NotFoundError } from "../invitation/errors";
import type { InvitationRepository } from "../invitation/ports";
import type { MediaAsset, MediaStore } from "./ports";

export const MAX_PHOTO_BYTES = 25 * 1024 * 1024;
/** Dưới mức này ảnh dễ bị mờ khi hiện hết chiều ngang điện thoại. */
const SMALL_SIDE = 800;
const UNUSED_KEEP_MS = 24 * 60 * 60 * 1000;

export class QuotaExceededError extends Error {
  constructor(
    public readonly usedBytes: number,
    public readonly quotaBytes: number,
  ) {
    super(`Vượt hạn mức dung lượng: ${usedBytes}/${quotaBytes} bytes`);
    this.name = "QuotaExceededError";
  }
}

export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ValidationError";
  }
}

export class MediaInUseError extends Error {
  constructor() {
    super("Ảnh đang được dùng trên thiệp nên chưa xóa được");
    this.name = "MediaInUseError";
  }
}

export const isSmallPhoto = (a: Pick<MediaAsset, "width" | "height">) => Math.min(a.width, a.height) < SMALL_SIDE;

export function toPhotoAssets(assets: MediaAsset[]): Map<string, PhotoAsset> {
  return new Map(
    assets.map((a) => [
      a.id,
      {
        id: a.id,
        width: a.width,
        height: a.height,
        palette: a.palette,
        // Bản gốc chỉ để lưu, thiệp dùng các cỡ đến 1600 px
        variants: a.variants.filter((v, i) => i === 0 || v.width <= 1600).map((v) => ({ width: v.width, url: `/media/${v.key}` })),
      },
    ]),
  );
}

interface MediaDeps {
  store: MediaStore;
  invitations: InvitationRepository;
  license: LicenseVerifier;
  clock: Clock;
}

async function load(deps: MediaDeps, id: string, agencyId: AgencyId): Promise<Invitation> {
  await assertAdminWrite(deps.license, deps.clock);
  const inv = await deps.invitations.byId(id, agencyId);
  if (!inv) throw new NotFoundError("Không tìm thấy thiệp");
  return inv;
}

const inUse = (inv: Invitation) => new Set([...usedAssetIds(inv.draft), ...(inv.published ? usedAssetIds(inv.published.content) : [])]);

export class AddInvitationMedia {
  constructor(private readonly deps: MediaDeps & { makeId: IdFactory; quotaBytes: number }) {}

  async execute(input: { invitationId: string; agencyId: AgencyId; buffer: Buffer }): Promise<MediaAsset> {
    await load(this.deps, input.invitationId, input.agencyId);
    if (input.buffer.length > MAX_PHOTO_BYTES) {
      throw new ValidationError("Ảnh nặng hơn 25 MB");
    }
    // Chừa chỗ cho ảnh QR và ảnh vừa bỏ khỏi thiệp chưa kịp dọn
    if ((await this.deps.store.listByInvitation(input.invitationId)).length >= MAX_PHOTOS * 2) {
      throw new ValidationError(`Mỗi thiệp dùng tối đa ${MAX_PHOTOS} ảnh`);
    }
    const used = await this.deps.store.totalBytes();
    if (used + input.buffer.length > this.deps.quotaBytes) {
      throw new QuotaExceededError(used, this.deps.quotaBytes);
    }
    return this.deps.store.put({
      id: this.deps.makeId(),
      agencyId: input.agencyId,
      invitationId: input.invitationId,
      buffer: input.buffer,
    });
  }
}

export class RemoveInvitationMedia {
  constructor(private readonly deps: MediaDeps) {}

  async execute(input: { invitationId: string; agencyId: AgencyId; assetId: string }): Promise<void> {
    const inv = await load(this.deps, input.invitationId, input.agencyId);
    if (inUse(inv).has(input.assetId)) throw new MediaInUseError();
    if (!(await this.deps.store.delete(input.invitationId, input.assetId))) {
      throw new NotFoundError("Không tìm thấy ảnh");
    }
  }
}

export class CleanUnusedMedia {
  constructor(private readonly deps: MediaDeps) {}

  /** Xóa ảnh không còn dùng ở nháp lẫn bản xuất bản, trừ ảnh vừa tải trong một ngày. */
  async execute(input: { invitationId: string; agencyId: AgencyId }): Promise<number> {
    const inv = await load(this.deps, input.invitationId, input.agencyId);
    const used = inUse(inv);
    const before = this.deps.clock.now().getTime() - UNUSED_KEEP_MS;
    const old = (await this.deps.store.listByInvitation(inv.id)).filter((a) => !used.has(a.id) && a.createdAt.getTime() < before);
    for (const a of old) await this.deps.store.delete(inv.id, a.id);
    return old.length;
  }
}
