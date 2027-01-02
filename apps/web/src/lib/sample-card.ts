import { emptyContent, type InvitationContent, type PhotoAsset } from "@wedding/core";
import photos from "./sample-photos.json";

// Tên, ảnh và địa điểm mẫu cho trang xem thiệp mẫu. Không lấy từ thiệp của khách.
// Kích thước và màu của ảnh do scripts/sample-photos.ts ghi ra.

export const SAMPLE_SETS = [
  { id: "ao-dai", name: "Áo dài đỏ" },
  { id: "vay", name: "Váy cưới, phim trường" },
  { id: "bien", name: "Ngoài biển" },
  { id: "sen", name: "Đầm sen" },
] as const;
type SharedSet = (typeof SAMPLE_SETS)[number]["id"];

/** Mỗi mẫu một buổi chụp riêng. */
const OWN_SETS = {
  "eternal-champagne": { id: "champagne", name: "Khách sạn cổ điển" },
  "seoul-in-love": { id: "seoul", name: "Phim trường rèm trắng" },
  "wedding-editorial": { id: "editorial", name: "Kiến trúc hiện đại" },
  "hy-su": { id: "hysu", name: "Nhà cổ, áo dài gấm" },
  "secret-garden": { id: "garden", name: "Nhà kính" },
  "la-vie-en-rose": { id: "rose", name: "Phòng hoa hồng" },
  "little-film": { id: "film", name: "Đồi thông, xe cổ" },
  "love-gazette": { id: "gazette", name: "Phố cũ, xe đạp" },
  "mediterranean-summer": { id: "mediterranean", name: "Sân nắng, hoa giấy" },
  "white-symphony": { id: "trang", name: "Phim trường trắng" },
  "khoi-mau": { id: "tuongmau", name: "Sân tường màu" },
  "thu-son": { id: "kinhthanh", name: "Cung đình, áo dài lụa" },
  "xep-lop": { id: "doihoa", name: "Đồi cẩm tú cầu" },
  "mot-net": { id: "nhaminh", name: "Căn hộ nắng" },
  "song-hanh": { id: "thuvien", name: "Thư viện cổ" },
  cham: { id: "muathu", name: "Mùa lá vàng" },
  "nhung-den": { id: "nhahat", name: "Nhà hát" },
} as const;
type OwnSet = (typeof OWN_SETS)[keyof typeof OWN_SETS]["id"];
export type SampleSet = SharedSet | OwnSet;

const ownSet = (templateId: string) => OWN_SETS[templateId as keyof typeof OWN_SETS] as (typeof OWN_SETS)[keyof typeof OWN_SETS] | undefined;

/** Các bộ ảnh xem được với một mẫu, bộ của riêng mẫu đứng đầu. */
export function setsFor(templateId: string): { id: SampleSet; name: string }[] {
  const own = ownSet(templateId);
  return own ? [own, ...SAMPLE_SETS] : [...SAMPLE_SETS];
}

export const startSet = (templateId: string): SampleSet => ownSet(templateId)?.id ?? "vay";

const PARTS = [["bia", "cover"], ["dau", "bride"], ["re", "groom"], ["ngang"], ["tran"], ["om"]] as const;
/** Bộ riêng của mẫu dày hơn. */
const MORE = [["di"], ["ngang2"], ["nho"]] as const;
/** Bản nhỏ cho điện thoại so với bản lớn. */
const SMALL = 0.6;
const isShared = (set: SampleSet): set is SharedSet => SAMPLE_SETS.some((s) => s.id === set);
const DAY = "2027-11-20";

/** Bộ ảnh đi kèm để album của mẫu dựng theo phần đủ dày. */
const WITH: Record<SharedSet, SharedSet> = { vay: "bien", bien: "vay", sen: "ao-dai", "ao-dai": "sen" };

export const SAMPLE_WISHES = [
  { name: "Mai Anh", text: "Chúc hai bạn luôn nắm tay nhau như hôm nay, và cười nhiều như hồi mới yêu." },
  { name: "Gia đình cô Lan", text: "Cô chú chúc hai cháu trăm năm hạnh phúc, sớm có tin vui." },
  { name: "Quốc Bảo", text: "Cuối cùng cũng chờ được ngày này. Hẹn gặp hai bạn ở Hải Phòng!" },
];

/** Cùng cặp đôi, thêm đủ nghi lễ và chuyện tình để thử mọi phần của mẫu dựng theo phần. */
export function fullSampleCard(set: SampleSet): ReturnType<typeof sampleCard> {
  const { content, assets } = sampleCard(set);
  const more = isShared(set) ? sampleCard(WITH[set]) : null;
  const extra = more?.content.photos.filter((p) => !p.role) ?? [];
  return {
    content: {
      ...content,
      message: "Chúng mình sắp về chung một nhà. Ngày vui ấy sẽ trọn vẹn hơn khi có bạn đến cùng ăn một bữa cơm, nghe một bài hát và chụp với chúng mình một tấm ảnh.",
      events: [
        { label: "Lễ Vu Quy", date: DAY, time: "08:00", venue: "Tư gia nhà gái", address: "12 Lạch Tray, Ngô Quyền, Hải Phòng" },
        { label: "Lễ Tân Hôn", date: DAY, time: "10:00", venue: "Tư gia nhà trai", address: "8 Văn Cao, Ngô Quyền, Hải Phòng" },
        { label: "Lễ Thành Hôn", date: DAY, time: "11:30", venue: "Nhà hàng Hoa Sen", address: "25 Trần Phú, Hải Phòng" },
      ],
      photos: [...content.photos, ...extra],
      story: [
        { when: "Mùa thu 2021", title: "Gặp nhau ở thư viện", text: "Minh mượn nhầm cuốn sách Hà đang tìm. Trả sách xong thì xin luôn số điện thoại.", assetId: `${set}-om` },
        { when: "Tết 2024", title: "Về ra mắt hai nhà", text: "Mẹ Minh gói dư hai chiếc bánh chưng cho Hà mang về. Cả nhà hiểu chuyện từ hôm đó.", assetId: `${set}-tran` },
        { when: "Tháng 5, 2027", title: "Lời cầu hôn", text: "Không hoa, không nhạc. Chỉ có hai đứa, một buổi sáng sớm và một câu hỏi.", assetId: isShared(set) ? `${WITH[set]}-om` : `${set}-di` },
      ],
    },
    assets: new Map([...assets, ...(more?.assets ?? [])]),
  };
}

export function sampleCard(set: SampleSet): { content: InvitationContent; assets: Map<string, PhotoAsset> } {
  const ids = (isShared(set) ? PARTS : [...PARTS, ...MORE]).map(([part, role]) => ({ assetId: `${set}-${part}`, ...(role ? { role } : {}) }));
  const base = emptyContent({ bride: "Thu Hà", groom: "Đức Minh", weddingDate: DAY });
  return {
    content: {
      ...base,
      couple: {
        weddingDate: DAY,
        bride: { name: "Thu Hà", father: "Nguyễn Văn An", mother: "Trần Thị Bình" },
        groom: { name: "Đức Minh", father: "Lê Quang Dũng", mother: "Phạm Thu Lan" },
      },
      events: [{ label: "Lễ thành hôn", date: DAY, time: "11:00", venue: "Nhà hàng Hoa Sen", address: "25 Trần Phú, Hải Phòng" }],
      photos: ids,
      gift: [{ bank: "Ngân hàng mẫu", number: "0000000000", holder: "NGUYEN THU HA" }],
      show: { countdown: true, wishes: true, studio: true },
      // Thư son phải đỏ, mà áo chú rể trong bộ ảnh này màu xanh lam
      ...(set === "kinhthanh" && { style: { mode: "preset" as const, id: "do" } }),
    },
    assets: new Map(
      ids.map(({ assetId }) => {
        const p = photos[assetId as keyof typeof photos];
        return [assetId, { id: assetId, ...p, variants: [...(isShared(set) ? [] : [{ width: Math.round(p.width * SMALL), url: `/mau-anh/nho/${assetId}.webp` }]), { width: p.width, url: `/mau-anh/${assetId}.webp` }] }];
      }),
    ),
  };
}
