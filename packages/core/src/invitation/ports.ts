import type { AgencyId } from "../shared-kernel/ids";
import type { Invitation, InvitationStatus } from "./entities";

export interface InvitationAdminRow {
  id: string;
  slug: string;
  coupleNames: string;
  status: InvitationStatus;
  weddingDate: string;
}

export interface InvitationRepository {
  bySlug(slug: string, agencyId: AgencyId): Promise<Invitation | null>;
  byId(id: string, agencyId: AgencyId): Promise<Invitation | null>;
  save(inv: Invitation): Promise<void>;
  listForAdmin(agencyId: AgencyId): Promise<InvitationAdminRow[]>;
  slugExists(slug: string, agencyId: AgencyId): Promise<boolean>;
}
