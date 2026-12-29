import type { ComponentType } from "react";
import type { InvitationConfig } from "@wedding/core";

export interface ViewEvent {
  label: string;
  datetime: Date;
  location: string;
}

export interface WishItem {
  senderName: string;
  message: string;
}

export interface InvitationViewProps {
  config: InvitationConfig;
  events: ViewEvent[];
  wishWall: WishItem[];
  guestName: string | null;
  /** token từ guest link (?g=) — phải đi kèm RSVP/wish để ghi nhận đúng khách (C1) */
  guestToken: string | null;
  /** chỉ dùng 2 cờ này ở view: còn nhận phản hồi không + có banner gia hạn không */
  canRespond: boolean;
  showBanner: boolean;
  slug: string;
}

export type TemplateComponent = ComponentType<InvitationViewProps>;
