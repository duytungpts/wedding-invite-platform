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
  templateId: string | null;
  /** Thiệp mang khách đến. Trống khi khách đến từ website. */
  sourceInvitationId: string | null;
  /** Trống ở khách hỏi có từ trước khi có ô đồng ý. */
  consentText: string | null;
  consentAt: Date | null;
  createdAt: Date;
}

export interface ContactLeadsRepository {
  append(lead: ContactLead): Promise<void>;
  list(agencyId: AgencyId): Promise<ContactLead[]>;
}
