import type { AgencyId } from "../shared-kernel/ids";
import type { SitePageContent, SitePageKey } from "../shared-kernel/site-page.schema";

export interface SitePageRepository {
  get(agencyId: AgencyId, pageKey: SitePageKey): Promise<SitePageContent | null>;
  save(agencyId: AgencyId, pageKey: SitePageKey, content: SitePageContent): Promise<void>;
}

export interface ContactLead {
  id: string;
  agencyId: AgencyId;
  name: string;
  phone: string;
  message: string;
  createdAt: Date;
}

export interface ContactLeadsRepository {
  append(lead: ContactLead): Promise<void>;
  list(agencyId: AgencyId): Promise<ContactLead[]>;
}
