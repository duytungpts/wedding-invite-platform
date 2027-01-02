export interface BoardCard {
  id: string;
  coupleNames: string;
  weddingDate: string;
  templateKey: string;
  cover: string | null;
  published: boolean;
  /** Đã xuất bản nhưng có sửa chưa đưa lên. */
  edited: boolean;
  /** Khách có link riêng, và bao nhiêu người trong số đó đã trả lời. */
  guests: number;
  replied: number;
  /** Tính cả câu trả lời từ link chung. */
  replies: number;
  /** Tổng số người nhận lời đến. */
  people: number;
  wishesWaiting: number;
}

export interface Task {
  href: string;
  count: number;
  text: string;
}

const DAY = 24 * 60 * 60 * 1000;
const SOON = 30;

/** Số ngày từ hôm nay tới ngày cưới, âm là đã qua. Cả hai là YYYY-MM-DD. */
export const daysUntil = (date: string, today: string): number => Math.round((Date.parse(date) - Date.parse(today)) / DAY);

export function daysText(date: string, today: string): string {
  const n = daysUntil(date, today);
  if (n === 0) return "Cưới hôm nay";
  return n > 0 ? `Còn ${n} ngày` : "Đã cưới";
}

/** Đám cưới sắp tới đứng trước, gần nhất lên đầu. Đám đã qua xếp sau, mới nhất trước. */
export function sortBoard(cards: BoardCard[], today: string): BoardCard[] {
  const rank = (c: BoardCard) => {
    const n = daysUntil(c.weddingDate, today);
    return n >= 0 ? n : 1e6 - n;
  };
  return [...cards].sort((a, b) => rank(a) - rank(b));
}

export const STAGES = { draft: "Đang soạn", inviting: "Đang mời khách", done: "Đã cưới" } as const;
export type Stage = keyof typeof STAGES;

export function stageOf(c: BoardCard, today: string): Stage {
  if (daysUntil(c.weddingDate, today) < 0) return "done";
  return c.published ? "inviting" : "draft";
}

const plain = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/gi, "d").toLowerCase();

/** Lọc theo giai đoạn và tên, gõ không dấu vẫn tìm được. */
export const filterBoard = (cards: BoardCard[], today: string, stage: Stage | null, name: string): BoardCard[] =>
  cards.filter((c) => (!stage || stageOf(c, today) === stage) && plain(c.coupleNames).includes(plain(name.trim())));

/** Việc nên làm tiếp với một thiệp. */
export function nextStep(c: BoardCard, today: string): { path: string; label: string } {
  if (c.wishesWaiting > 0) return { path: "/phan-hoi", label: "Duyệt lời chúc" };
  const done = stageOf(c, today) === "done";
  if (!c.published) return { path: "", label: done ? "Mở thiệp" : "Soạn tiếp" };
  if (done) return { path: "/phan-hoi", label: "Xem phản hồi" };
  return c.edited ? { path: "", label: "Cập nhật thiệp" } : { path: "/khach", label: "Lấy link mời" };
}

/** Việc studio cần để mắt tới. Không có việc thì trả danh sách rỗng. */
export function boardTasks(cards: BoardCard[], recentLeads: number, today: string): Task[] {
  const edit = (c: BoardCard | undefined) => `/admin/invitations/${c?.id}`;
  const upcoming = sortBoard(cards, today).filter((c) => daysUntil(c.weddingDate, today) >= 0);
  const wishes = cards.filter((c) => c.wishesWaiting > 0);
  const late = upcoming.filter((c) => !c.published && daysUntil(c.weddingDate, today) <= SOON);
  const edited = upcoming.filter((c) => c.edited);
  return [
    { href: "/admin/khach-hoi", count: recentLeads, text: "khách hỏi trong 7 ngày qua" },
    { href: `${edit(wishes[0])}/phan-hoi`, count: wishes.reduce((n, c) => n + c.wishesWaiting, 0), text: "lời chúc chờ duyệt" },
    { href: edit(late[0]), count: late.length, text: `thiệp chưa xuất bản, cưới trong ${SOON} ngày tới` },
    { href: edit(edited[0]), count: edited.length, text: "thiệp đã sửa nhưng khách chưa thấy" },
  ].filter((t) => t.count > 0);
}
