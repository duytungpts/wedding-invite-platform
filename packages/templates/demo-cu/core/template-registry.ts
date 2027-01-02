import type { InvitationConfig } from "./template-config.schema";

// Registry DATA của template — id/name/defaultConfig, KHÔNG chứa React.
// packages/templates sẽ map id → component; admin UI & site đại lý đọc data này.

export interface TemplateDef {
  id: string;
  name: string;
  tagline: string;
  defaultConfig: InvitationConfig;
}

function makeDefaultConfig(primary: string, secondary: string, fontTitle: string, fontBody: string): InvitationConfig {
  return {
    theme: { primary, secondary, fontTitle, fontBody },
    musicKey: null,
    sections: [
      { kind: "hero", title: "", subtitle: "Trân trọng kính mời", coverImage: "https://placehold.co/1080x1620" },
      { kind: "couple-info", brideName: "", groomName: "", intro: "" },
      { kind: "countdown", heading: "Đếm ngược ngày chung đôi" },
      { kind: "events", heading: "Thời gian & địa điểm" },
      { kind: "rsvp", heading: "Xác nhận tham dự" },
    ],
  };
}

export const TEMPLATE_REGISTRY: readonly TemplateDef[] = [
  { id: "classic", name: "Cổ điển", tagline: "Serif trang trọng trên nền ngà ấm", defaultConfig: makeDefaultConfig("#a63d5f", "#3d2b2e", "Playfair Display", "Be Vietnam Pro") },
  { id: "modern", name: "Hiện đại", tagline: "Tối ưu khoảng trắng, đường nét sắc gọn", defaultConfig: makeDefaultConfig("#0e7d6e", "#1c2422", "Space Grotesk", "Inter") },
  { id: "korea", name: "Korea", tagline: "Pastel hồng dịu nhẹ cùng cánh hoa rơi", defaultConfig: makeDefaultConfig("#d48c94", "#3a3335", "Nanum Myeongjo", "Noto Sans KR") },
  { id: "vibrant", name: "Rực rỡ", tagline: "Sắc đỏ hỷ truyền thống kết hợp ánh kim", defaultConfig: makeDefaultConfig("#c92a2a", "#3b1616", "Playfair Display", "Be Vietnam Pro") },
  { id: "vintage", name: "Vintage", tagline: "Giấy cổ sepia, khung viền hoài niệm", defaultConfig: makeDefaultConfig("#7f5539", "#3c2a1e", "Georgia", "Be Vietnam Pro") },
  { id: "minimal", name: "Tối giản", tagline: "Đen trắng tinh khiết, bố cục tạp chí", defaultConfig: makeDefaultConfig("#1f2933", "#111827", "Inter", "Inter") },
  { id: "floral", name: "Hoa", tagline: "Sắc hoa vườn sớm lãng mạn và mềm mại", defaultConfig: makeDefaultConfig("#9d4e6b", "#3b2530", "Playfair Display", "Be Vietnam Pro") },
  { id: "coastal", name: "Biển", tagline: "Xanh đại dương thoáng đãng cho tiệc biển", defaultConfig: makeDefaultConfig("#1d6f8a", "#143642", "Cormorant Garamond", "Inter") },
  { id: "mountain", name: "Núi", tagline: "Xanh rừng thông sương sớm, mộc mạc tự nhiên", defaultConfig: makeDefaultConfig("#3b6e52", "#1f3328", "Cormorant Garamond", "Be Vietnam Pro") },
  { id: "contemporary", name: "Đương đại", tagline: "Tương phản nghệ thuật, nhịp điệu táo bạo", defaultConfig: makeDefaultConfig("#4f46e5", "#1e1b4b", "Space Grotesk", "Inter") },
  { id: "royal", name: "Hoàng gia", tagline: "Nền đêm sang trọng cùng điểm nhấn vàng kim", defaultConfig: makeDefaultConfig("#c8a45d", "#f5efe6", "Playfair Display", "Be Vietnam Pro") },
  { id: "vietnam", name: "Thanh lịch VN", tagline: "Đỏ trầm & kem lụa đậm nét Á Đông", defaultConfig: makeDefaultConfig("#9e2a2b", "#3d1e1e", "Playfair Display", "Be Vietnam Pro") },
  // Mẫu Signature cao cấp (xu hướng 2025–2026: CineLove & Quiet Luxury Editorial)
  { id: "song-hy", name: "Song Hỷ Hoàng Kim", tagline: "Đỏ đô, vàng kim & dấu ấn chữ Song Hỷ 囍 truyền thống cách tân", defaultConfig: makeDefaultConfig("#8b1e24", "#3a1215", "Playfair Display", "Be Vietnam Pro") },
  { id: "vogue", name: "Tạp Chí Vogue", tagline: "Bố cục tạp chí thời trang Editorial đen trắng & champagne", defaultConfig: makeDefaultConfig("#141414", "#1f1f1f", "Playfair Display", "Inter") },
  { id: "sage-arch", name: "Vườn Lá Sage", tagline: "Khung ảnh vòm cung châu Âu & nhánh lá ô-liu vẽ nét thanh mảnh", defaultConfig: makeDefaultConfig("#4a675a", "#26362e", "Cormorant Garamond", "Be Vietnam Pro") },
  { id: "cinema-film", name: "Dải Phim Điện Ảnh", tagline: "Khung cuộn phim 35mm cổ điển mang hơi thở điện ảnh lãng mạn", defaultConfig: makeDefaultConfig("#1b3a4b", "#1e293b", "Cormorant Garamond", "Inter") },
  { id: "celestial", name: "Đêm Sao Lãng Mạn", tagline: "Bầu trời đêm lấp lánh sao & trăng khuyết vàng champagne", defaultConfig: makeDefaultConfig("#d8b86a", "#f3ede2", "Playfair Display", "Be Vietnam Pro") },
  {
    id: "red-vow",
    name: "Lời Hẹn Đỏ Son",
    tagline: "Ảnh cưới nền đỏ đô, chữ viết tay trắng và lịch cưới trên thiệp ngà",
    defaultConfig: {
      theme: { primary: "#761225", secondary: "#390811", fontTitle: "Ephesis", fontBody: "Times New Roman" },
      musicKey: "red-vow.mp3",
      sections: [
        { kind: "hero", title: "", subtitle: "Trân trọng kính mời", coverImage: "/media/red-vow/cover.webp" },
        { kind: "couple-info", brideName: "", groomName: "", intro: "Đến chung vui cùng gia đình chúng mình trong ngày thành hôn." },
        { kind: "countdown", heading: "Đếm ngược ngày chung đôi" },
        { kind: "events", heading: "Thời gian & địa điểm" },
        {
          kind: "gallery",
          images: ["groom", "bride", "whisper", "tulips", "kiss", "veil"].map((name) => `/media/red-vow/${name}.webp`),
        },
        { kind: "wishes", heading: "Lời chúc" },
        { kind: "rsvp", heading: "Xác nhận tham dự" },
      ],
    },
  },
] as const;

export function getTemplateDef(id: string): TemplateDef | null {
  return TEMPLATE_REGISTRY.find((t) => t.id === id) ?? null;
}

export function templateIds(): string[] {
  return TEMPLATE_REGISTRY.map((t) => t.id);
}
