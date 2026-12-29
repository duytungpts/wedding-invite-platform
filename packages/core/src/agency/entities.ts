import type { AgencyId } from "../shared-kernel/ids";
import { BrandTokens } from "../invitation/value-objects";

export class UnknownTemplateError extends Error {
  constructor(id: string) {
    super(`Template không tồn tại: ${id}`);
    this.name = "UnknownTemplateError";
  }
}

export interface AgencyProfileFields {
  agencyId: AgencyId;
  name: string;
  logoKey: string | null;
  brand: BrandTokens;
  enabledTemplates: string[];
  domain: string | null;
}

export class AgencyProfile {
  private constructor(
    public readonly agencyId: AgencyId,
    public name: string,
    public logoKey: string | null,
    public brand: BrandTokens,
    public enabledTemplates: string[],
    public domain: string | null,
  ) {}

  static from(fields: AgencyProfileFields): AgencyProfile {
    return new AgencyProfile(fields.agencyId, fields.name, fields.logoKey, fields.brand, [...fields.enabledTemplates], fields.domain);
  }

  enableTemplate(id: string, knownIds: string[]): void {
    if (!knownIds.includes(id)) {
      throw new UnknownTemplateError(id);
    }
    if (!this.enabledTemplates.includes(id)) {
      this.enabledTemplates.push(id);
    }
  }
}
