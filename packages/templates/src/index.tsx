import type { ComponentType } from "react";
import { CardFrame } from "./kit/frame";
import type { CardProps, ReplyProps } from "./kit/types";
import { COLLECTION } from "@wedding/core/client";
import { Collection } from "./collection/collection";
import { Cham } from "./cham/cham";
import { KhoiMau } from "./khoi-mau/khoi-mau";
import { MotNet } from "./mot-net/mot-net";
import { NhungDen } from "./nhung-den/nhung-den";
import { SongHanh } from "./song-hanh/song-hanh";
import { ThuSon } from "./thu-son/thu-son";
import { XepLop } from "./xep-lop/xep-lop";

export type { CardMode, PreviousReply } from "./kit/types";

const COLLECTION_KEYS = new Set(Object.keys(COLLECTION).map((id) => `${id}@1`));

/** Giữ lại bản cũ khi ra bản mới: thiệp đã xuất bản vẫn dùng bản của nó. */
const DESIGNS: Record<string, ComponentType<CardProps>> = {
  "khoi-mau@1": KhoiMau,
  "thu-son@1": ThuSon,
  "xep-lop@1": XepLop,
  "mot-net@1": MotNet,
  "song-hanh@1": SongHanh,
  "cham@1": Cham,
  "nhung-den@1": NhungDen,
};

/** Mẫu có bố cục riêng từ 900px. Mẫu còn lại luôn là thiệp dọc hẹp ở giữa. */
const WIDE = new Set(["mot-net@1", "song-hanh@1", "cham@1", "nhung-den@1"]);

export const hasDesign = (templateKey: string): boolean => templateKey in DESIGNS || COLLECTION_KEYS.has(templateKey);

export function InvitationCard({ templateKey, card, wishes, version, ...reply }: { templateKey: string; version: string } & CardProps & ReplyProps) {
  if (card.look && COLLECTION_KEYS.has(templateKey)) {
    return (
      <CardFrame {...reply} card={card} version={version}>
        <Collection id={templateKey.split("@")[0]!} card={card} look={card.look} wishes={wishes} reply={reply} />
      </CardFrame>
    );
  }
  const Design = DESIGNS[templateKey];
  // Không thay bằng mẫu khác: khách sẽ thấy một tấm thiệp không phải của cặp đôi này
  if (!Design) throw new Error(`Không có mẫu ${templateKey} trong phiên bản này`);
  return (
    <CardFrame {...reply} card={card} version={version} wide={WIDE.has(templateKey)}>
      <Design card={card} guestName={reply.guestName} wishes={wishes} />
    </CardFrame>
  );
}
