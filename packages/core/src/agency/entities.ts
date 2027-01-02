import type { AgencyId } from "../shared-kernel/ids";
import type { BrandTokens } from "../invitation/value-objects";

export class UnknownTemplateError extends Error {
  constructor(id: string) {
    super(`Template không tồn tại: ${id}`);
    this.name = "UnknownTemplateError";
  }
}

/** Cách liên hệ hiện trên website. Để trống mục nào thì mục đó không hiện. */
export interface AgencyContact {
  phone: string;
  zalo: string;
  address: string;
  facebook: string;
}

export const NO_CONTACT: AgencyContact = { phone: "", zalo: "", address: "", facebook: "" };

export interface AgencyProfileFields {
  agencyId: AgencyId;
  name: string;
  logoKey: string | null;
  brand: BrandTokens;
  /** Mẫu đại lý không muốn hiện trên website. Vẫn tạo thiệp bằng mẫu đó được. */
  hiddenTemplates: string[];
  domain: string | null;
  contact?: AgencyContact;
}

export class AgencyProfile {
  private constructor(
    public readonly agencyId: AgencyId,
    public name: string,
    public logoKey: string | null,
    public brand: BrandTokens,
    public readonly hiddenTemplates: readonly string[],
    public domain: string | null,
    public contact: AgencyContact,
  ) {}

  static from(fields: AgencyProfileFields): AgencyProfile {
    return new AgencyProfile(fields.agencyId, fields.name, fields.logoKey, fields.brand, [...fields.hiddenTemplates], fields.domain, { ...NO_CONTACT, ...fields.contact });
  }
}

export const visibleTemplates = <T extends { id: string }>(usable: T[], hidden: readonly string[]): T[] => usable.filter((t) => !hidden.includes(t.id));
