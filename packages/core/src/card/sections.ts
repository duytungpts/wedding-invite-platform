import type { InvitationContent, SectionId } from "../shared-kernel/content.schema";

// Thiệp dựng theo phần: mỗi phần có vài kiểu trình bày, mỗi mẫu chọn sẵn thứ tự và kiểu của mình.

/** Kiểu trình bày của từng phần, kèm tên hiện ở màn hình soạn. */
export const VARIANTS = {
  hero: {
    wreath: "Ảnh giữa vòng hoa", split: "Chia đôi", portrait: "Ảnh trong khung", arch: "Ảnh trong vòm", ornament: "Hoa văn truyền thống",
    magazine: "Bìa tạp chí", film: "Tựa phim", newspaper: "Trang nhất báo", gate: "Cửa vòm kiến trúc", minimal: "Chữ lớn",
  },
  invite: { formal: "Trang trọng, căn giữa", columns: "Hai cột", family: "Hai bên gia đình", framed: "Trong khung", letter: "Thư viết tay", announcement: "Tin báo" },
  couple: { pair: "Hai ảnh cạnh nhau", offset: "Hai ảnh so le", medallion: "Khung bầu dục" },
  story: { line: "Trục dọc", alternate: "So le hai bên", chapters: "Từng chương", polaroid: "Ảnh lấy liền", blocks: "Khối biên tập", minimal: "Tối giản" },
  gallery: { masonry: "Xếp gạch", editorial: "Biên tập", film: "Dải phim", polaroid: "Ảnh lấy liền", sequence: "Ảnh nối tiếp", grid: "Lưới đều", organic: "Bo tự nhiên" },
  day: { line: "Một dòng", calendar: "Lịch tháng", big: "Ngày cỡ lớn" },
  schedule: { cards: "Thẻ", ceremony: "Nghi lễ", minimal: "Danh sách", itinerary: "Bảng giờ", postcard: "Bưu thiếp", timeline: "Trục giờ" },
  place: { plain: "Danh sách", framed: "Trong khung" },
  rsvp: { luxury: "Khung viền đôi", minimal: "Tối giản", botanical: "Khung lá", traditional: "Truyền thống", postcard: "Bưu thiếp", editorial: "Biên tập", film: "Điện ảnh" },
  wishes: { lines: "Dòng chữ", notes: "Mảnh giấy" },
  gift: { plain: "Một nút", framed: "Trong khung" },
  thanks: { sign: "Chữ ký", photo: "Ảnh kết", credits: "Danh sách cuối phim" },
} as const satisfies Record<SectionId, Record<string, string>>;

export type Variant<S extends SectionId> = keyof (typeof VARIANTS)[S] & string;
export type SectionSetup = { [S in SectionId]: readonly [S, Variant<S>] }[SectionId];
export interface SectionView {
  id: SectionId;
  variant: string;
}

/**
 * Thứ tự và kiểu của các phần sẽ hiện. Phần mở đầu luôn đứng đầu và không ẩn được.
 * Phần mà thứ tự đã lưu chưa có thì nằm ngay sau phần đứng trước nó trong mẫu.
 */
export function arrangeSections(content: Pick<InvitationContent, "layout" | "look">, defaults: readonly SectionSetup[]): (SectionView & { hidden: boolean })[] {
  const ids = defaults.map(([id]) => id);
  const order: SectionId[] = ["hero"];
  for (const id of content.layout?.order ?? []) if (ids.includes(id) && !order.includes(id)) order.push(id);
  ids.forEach((id, i) => {
    if (!order.includes(id)) order.splice(i ? order.indexOf(ids[i - 1]!) + 1 : 0, 0, id);
  });
  return order.map((id) => {
    const own = defaults.find(([d]) => d === id)![1];
    const picked = content.look?.variants?.[id];
    return { id, variant: picked && picked in VARIANTS[id] ? picked : own, hidden: id !== "hero" && !!content.layout?.hidden.includes(id) };
  });
}
