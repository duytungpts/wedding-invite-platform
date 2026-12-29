import type { InvitationSummary } from "./ports";
import type { GuestResponse } from "./entities";

// Logic đếm dùng chung cho mọi SummaryStore (in-memory lẫn Drizzle) — tránh drift giữa các adapter.
// RSVP của guest: unique theo guestId (đơn vị "chốt số bàn" là một người); anonymous: đếm từng row.
// Wish: chỉ đếm bài đã duyệt.

export function computeSummary(rows: GuestResponse[]): InvitationSummary {
  const seenYes = new Set<string>();
  const seenNo = new Set<string>();
  let rsvpYes = 0;
  let rsvpNo = 0;
  let wishes = 0;

  for (const r of rows) {
    if (r.type === "wish") {
      if (r.approved) wishes += 1;
      continue;
    }
    const guestKey = r.source.kind === "guest" ? r.source.guestId : null;
    if (r.attending === true) {
      if (guestKey === null) {
        rsvpYes += 1;
      } else if (!seenYes.has(guestKey)) {
        seenYes.add(guestKey);
        rsvpYes += 1;
      }
    } else if (r.attending === false) {
      if (guestKey === null) {
        rsvpNo += 1;
      } else if (!seenNo.has(guestKey)) {
        seenNo.add(guestKey);
        rsvpNo += 1;
      }
    }
  }

  return { rsvpYes, rsvpNo, wishes };
}
