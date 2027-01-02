import type { CardView } from "@wedding/core/client";

/** guest: khách thật. preview: đại lý đang soạn. review: cặp đôi soát. sample: thiệp mẫu trên website. */
export type CardMode = "guest" | "preview" | "review" | "sample";

export interface CardProps {
  card: CardView;
  guestName: string | null;
  wishes: { name: string; text: string }[];
}

export interface PreviousReply {
  attending: boolean;
  partySize: number;
}

export interface ReplyProps {
  mode: CardMode;
  slug: string;
  guestName: string | null;
  guestKey: string | null;
  previous: PreviousReply | null;
  /** false khi thiệp đã ngừng nhận câu trả lời. */
  open: boolean;
}
