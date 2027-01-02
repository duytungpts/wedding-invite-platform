import type { AgencyId } from "../shared-kernel/ids";

export interface ReportCard {
  invitationId: string;
  coupleNames: string;
  /** Xuất bản lần đầu trong tháng này. */
  published: boolean;
  views: number;
  replies: number;
}

export interface MonthReport {
  /** Chỉ gồm thiệp có ít nhất một số trong tháng, nhiều lượt xem đứng trước. */
  cards: ReportCard[];
  leads: { website: number; card: number };
}

export interface ReportStore {
  month(agencyId: AgencyId, month: string): Promise<MonthReport>;
}
