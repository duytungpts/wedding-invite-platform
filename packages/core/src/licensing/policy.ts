import type { Clock } from "../shared/ports";
import { PolicyBlockedError } from "../invitation/errors";
import type { LicenseStatus, LicenseVerifier } from "./ports";

export interface AccessDecision {
  publicView: boolean;
  publicRespond: boolean;
  adminWrite: boolean;
  marketingBanner: boolean;
}

const RESPOND_GRACE_AFTER_WEDDING_MS = 7 * 24 * 60 * 60 * 1000;

export class AccessPolicy {
  /**
   * Nguồn chân lý duy nhất về quyền khi license đổi trạng thái.
   * - active/grace: mọi thứ mở.
   * - lapsed: khách mời vẫn xem thiệp; RSVP/wish còn nhận tới hết ngày cưới cuối + 7 ngày
   *   (điều khoản "không đứt thiệp" — thắng mọi mốc thời gian khác); admin bị khóa, bật banner gia hạn.
   */
  static decide(status: LicenseStatus, now: Date, lastLiveWedding: Date | null): AccessDecision {
    if (status === "active" || status === "grace") {
      return { publicView: true, publicRespond: true, adminWrite: true, marketingBanner: false };
    }
    const respondWindowEnd =
      lastLiveWedding === null ? null : lastLiveWedding.getTime() + RESPOND_GRACE_AFTER_WEDDING_MS;
    return {
      publicView: true,
      publicRespond: respondWindowEnd !== null && now.getTime() <= respondWindowEnd,
      adminWrite: false,
      marketingBanner: true,
    };
  }
}

/** C2 enforcement: mọi thao tác write của admin phải qua cửa này trước khi chạm repo. */
export async function assertAdminWrite(license: LicenseVerifier, clock: Clock): Promise<void> {
  const status = await license.status();
  const decision = AccessPolicy.decide(status, clock.now(), null);
  if (!decision.adminWrite) {
    throw new PolicyBlockedError("Dịch vụ cần gia hạn để tiếp tục thao tác này");
  }
}
