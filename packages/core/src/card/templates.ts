import type { MusicKey } from "../shared-kernel/content.schema";
import { COLLECTION, type Design } from "./collection";
import { tonesFromHue, type Tones } from "./color";

// Danh mục mẫu thiệp. Quyền dùng, giá và trạng thái bán không nằm ở đây mà ở dịch vụ trung tâm.

export interface TemplatePreset {
  id: string;
  name: string;
  colors: Tones;
}

export interface TemplateManifest {
  id: string;
  /** Tăng khi đổi bố cục và giữ lại bản cũ, vì thiệp đã xuất bản vẫn dùng bản cũ. */
  version: number;
  name: string;
  tagline: string;
  music: MusicKey;
  /** P là khung dọc 3:4, L là khung ngang 4:3. "LPP" là một ngang, hai dọc. */
  album: { max: number; patterns: readonly string[] };
  presets: readonly TemplatePreset[];
  /** Mẫu có màu riêng thì không lấy màu theo ảnh bìa hay lựa chọn của studio. */
  colors?: Tones;
  /** Có thì thiệp dựng theo phần: studio đổi được thứ tự, kiểu trình bày, font và chuyển động. */
  design?: Design;
}

const PRESETS: readonly TemplatePreset[] = [
  { id: "do", name: "Đỏ", colors: tonesFromHue(25) },
  { id: "la", name: "Xanh lá", colors: tonesFromHue(130) },
  { id: "bien", name: "Xanh biển", colors: tonesFromHue(240) },
];

export const TEMPLATES: readonly TemplateManifest[] = [
  {
    id: "khoi-mau",
    version: 1,
    name: "Khối màu",
    tagline: "Mảng màu lớn, ngày cưới cỡ to",
    music: "nang-som",
    album: { max: 20, patterns: ["P", "L", "PP", "LPP", "PPL"] },
    presets: PRESETS,
  },
  {
    id: "thu-son",
    version: 1,
    name: "Thư son",
    tagline: "Hai cánh cửa Song Hỷ mở ra ảnh cưới",
    music: "canon",
    album: { max: 18, patterns: ["P", "L", "PP", "LPP", "PPL"] },
    presets: PRESETS,
  },
  {
    id: "xep-lop",
    version: 1,
    name: "Xếp lớp",
    tagline: "Mỗi phần là một lớp màu trượt lên nhau",
    music: "nang-som",
    album: { max: 18, patterns: ["P", "L", "PP", "LL", "LPP", "PPL"] },
    presets: PRESETS,
  },
  {
    id: "mot-net",
    version: 1,
    name: "Một nét",
    tagline: "Một nét vẽ chạy suốt tấm thiệp",
    music: "prelude",
    album: { max: 16, patterns: ["P", "L", "PP", "LPP"] },
    presets: PRESETS,
  },
  {
    id: "song-hanh",
    version: 1,
    name: "Song hành",
    tagline: "Ảnh tách đôi rồi khớp lại khi cuộn",
    music: "prelude",
    album: { max: 20, patterns: ["P", "L", "PP", "LPP", "PPL"] },
    presets: PRESETS,
  },
  {
    id: "cham",
    version: 1,
    name: "Chạm",
    tagline: "Hai vòng tròn tiến lại gần nhau",
    music: "canon",
    album: { max: 24, patterns: ["P", "L"] },
    presets: PRESETS,
  },
  {
    id: "nhung-den",
    version: 1,
    name: "Nhung đen",
    tagline: "Ảnh sáng hiện ra từ nền đen, chữ champagne",
    music: "prelude",
    album: { max: 20, patterns: ["P", "L", "PP", "LPP", "PPL"] },
    presets: PRESETS,
    colors: { dark: "#1c1a19", light: "#f6f2ea", mid: "#e8d5ae" },
  },
  {
    id: "eternal-champagne",
    version: 1,
    name: "Eternal Champagne",
    tagline: "Viền vàng thanh, chữ lồng tên hai người",
    music: "prelude",
    album: { max: 24, patterns: ["P", "L", "PP", "LPP", "PPL"] },
    presets: PRESETS,
    design: COLLECTION["eternal-champagne"],
  },
  {
    id: "seoul-in-love",
    version: 1,
    name: "Seoul in Love",
    tagline: "Ảnh ban ngày, lề rộng, chữ viết tay",
    music: "nang-som",
    album: { max: 24, patterns: ["P", "L", "PP", "LPP", "PPL"] },
    presets: PRESETS,
    design: COLLECTION["seoul-in-love"],
  },
  {
    id: "wedding-editorial",
    version: 1,
    name: "The Wedding Editorial",
    tagline: "Như một số tạp chí dành riêng cho hai người",
    music: "prelude",
    album: { max: 24, patterns: ["P", "L", "PP", "LPP", "PPL"] },
    presets: PRESETS,
    design: COLLECTION["wedding-editorial"],
  },
  {
    id: "hy-su",
    version: 1,
    name: "Hỷ Sự",
    tagline: "Phong thư đỏ mở ra chữ Song Hỷ",
    music: "canon",
    album: { max: 24, patterns: ["P", "L", "PP", "LPP", "PPL"] },
    presets: PRESETS,
    design: COLLECTION["hy-su"],
  },
  {
    id: "secret-garden",
    version: 1,
    name: "Secret Garden",
    tagline: "Cổng vòm giữa vườn lá",
    music: "nang-som",
    album: { max: 24, patterns: ["P", "L", "PP", "LPP", "PPL"] },
    presets: PRESETS,
    design: COLLECTION["secret-garden"],
  },
  {
    id: "la-vie-en-rose",
    version: 1,
    name: "La Vie en Rose",
    tagline: "Hoa màu nước ôm quanh ảnh cưới",
    music: "canon",
    album: { max: 24, patterns: ["P", "L", "PP", "LPP", "PPL"] },
    presets: PRESETS,
    design: COLLECTION["la-vie-en-rose"],
  },
  {
    id: "little-film",
    version: 1,
    name: "Our Little Film",
    tagline: "Chuyện hai người kể như một bộ phim",
    music: "prelude",
    album: { max: 24, patterns: ["P", "L", "PP", "LPP", "PPL"] },
    presets: PRESETS,
    design: COLLECTION["little-film"],
  },
  {
    id: "love-gazette",
    version: 1,
    name: "Love Gazette",
    tagline: "Trang nhất báo cưới và những tấm ảnh lấy liền",
    music: "nang-som",
    album: { max: 24, patterns: ["P", "L", "PP", "LPP", "PPL"] },
    presets: PRESETS,
    design: COLLECTION["love-gazette"],
  },
  {
    id: "mediterranean-summer",
    version: 1,
    name: "Mediterranean Summer",
    tagline: "Mái vòm, nắng và gạch hoa vùng biển",
    music: "nang-som",
    album: { max: 24, patterns: ["P", "L", "PP", "LPP", "PPL"] },
    presets: PRESETS,
    design: COLLECTION["mediterranean-summer"],
  },
  {
    id: "white-symphony",
    version: 1,
    name: "The White Symphony",
    tagline: "Khoảng trắng, chữ lớn, ảnh đen trắng",
    music: "prelude",
    album: { max: 24, patterns: ["P", "L", "PP", "LPP", "PPL"] },
    presets: PRESETS,
    design: COLLECTION["white-symphony"],
  },
];

export const templateKey = (t: TemplateManifest) => `${t.id}@${t.version}`;

/** Nhận "khoi-mau" (bản mới nhất) hoặc "khoi-mau@1". Không có thì trả null, không thay bằng mẫu khác. */
export function findTemplate(key: string): TemplateManifest | null {
  const [id, version] = key.split("@");
  const all = TEMPLATES.filter((t) => t.id === id && (version === undefined || t.version === Number(version)));
  return all.reduce<TemplateManifest | null>((a, t) => (a && a.version > t.version ? a : t), null);
}

export const templateIds = (): string[] => [...new Set(TEMPLATES.map((t) => t.id))];
