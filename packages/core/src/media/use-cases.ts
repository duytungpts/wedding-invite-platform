import type { AgencyId } from "../shared-kernel/ids";
import { assertAdminWrite } from "../licensing/policy";
import type { Clock, IdFactory } from "../shared/ports";
import { NotFoundError } from "../invitation/errors";
import type { InvitationRepository } from "../invitation/ports";
import { MediaAsset, type MediaStore } from "./ports";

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

export interface AddInvitationMediaDeps {
  store: MediaStore;
  invitations: InvitationRepository;
  license: Parameters<typeof assertAdminWrite>[0];
  clock: Clock;
  makeId: IdFactory;
  quotaBytes: number;
}

export class AddInvitationMedia {
  constructor(private readonly deps: AddInvitationMediaDeps) {}

  async execute(input: {
    invitationId: string;
    agencyId: AgencyId;
    buffer: Buffer;
    mime: string;
  }): Promise<MediaAsset> {
    await assertAdminWrite(this.deps.license, this.deps.clock);
    const invitation = await this.deps.invitations.byId(input.invitationId, input.agencyId);
    if (!invitation) {
      throw new NotFoundError("Không tìm thấy thiệp");
    }
    if (!input.mime.startsWith("image/")) {
      throw new ValidationError("Chỉ nhận file ảnh");
    }
    const used = await this.deps.store.totalBytes();
    if (used + input.buffer.length > this.deps.quotaBytes) {
      throw new QuotaExceededError(used + input.buffer.length, this.deps.quotaBytes);
    }
    return this.deps.store.put({
      id: this.deps.makeId(),
      agencyId: input.agencyId,
      invitationId: input.invitationId,
      kind: "image",
      buffer: input.buffer,
      mime: input.mime,
    });
  }
}
