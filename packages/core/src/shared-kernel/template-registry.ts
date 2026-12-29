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
] as const;

export function getTemplateDef(id: string): TemplateDef | null {
  return TEMPLATE_REGISTRY.find((t) => t.id === id) ?? null;
}

export function templateIds(): string[] {
  return TEMPLATE_REGISTRY.map((t) => t.id);
}
