import { z } from "zod";

export const SITE_PAGE_KEYS = ["home", "templates", "couples", "pricing", "contact"] as const;
export type SitePageKey = (typeof SITE_PAGE_KEYS)[number];

export const SITE_PAGE_LABELS: Record<SitePageKey, string> = {
  home: "Trang chủ",
  templates: "Mẫu thiệp",
  couples: "Cặp đôi",
  pricing: "Bảng giá",
  contact: "Liên hệ",
};

export const SitePageSectionSchema = z.object({
  heading: z.string().min(1),
  body: z.string(),
});

export const SitePageContentSchema = z.object({
  heroTitle: z.string().min(1),
  heroSubtitle: z.string(),
  sections: z.array(SitePageSectionSchema),
});

export type SitePageSection = z.infer<typeof SitePageSectionSchema>;
export type SitePageContent = z.infer<typeof SitePageContentSchema>;

export function isSitePageKey(raw: string): raw is SitePageKey {
  return (SITE_PAGE_KEYS as readonly string[]).includes(raw);
}

export function parseSitePageContent(raw: unknown): SitePageContent {
  return SitePageContentSchema.parse(raw);
}

export const DEFAULT_SITE_PAGES: Record<SitePageKey, SitePageContent> = {
  home: {
    heroTitle: "Thiệp cưới điện tử tinh tế cho ngày trọng đại",
    heroSubtitle: "Thiết kế hiện đại, gửi mời nhanh qua Zalo/Facebook, quản lý RSVP & lời chúc trọn gói.",
    sections: [
      {
        heading: "Trải nghiệm di động mượt mà",
        body: "Mỗi tấm thiệp được tối ưu cho điện thoại với hiệu ứng mượt, ảnh sắc nét và nhạc nền dịu êm.",
      },
      {
        heading: "Cá nhân hóa từng khách mời",
        body: "Tạo link mời riêng mang tên từng khách, theo dõi xác nhận tham dự và lời chúc theo thời gian thực.",
      },
    ],
  },
  templates: {
    heroTitle: "Bộ sưu tập mẫu thiệp cưới",
    heroSubtitle: "Lựa chọn phong cách phù hợp từ Cổ điển, Korea, Tối giản đến Hoàng gia và Thanh lịch Việt Nam.",
    sections: [],
  },
  couples: {
    heroTitle: "Các cặp đôi tiêu biểu",
    heroSubtitle: "Những tấm thiệp đã được hoàn thiện và chia sẻ cùng bạn bè, người thân.",
    sections: [],
  },
  pricing: {
    heroTitle: "Bảng giá dịch vụ thiệp cưới",
    heroSubtitle: "Minh bạch, trọn gói từ khâu dựng nội dung đến ngày diễn ra lễ cưới.",
    sections: [
      {
        heading: "Gói Tiêu Chuẩn — 490.000đ",
        body: "Chọn mẫu có sẵn, đầy đủ RSVP, sổ lời chúc, bản đồ và link mời cá nhân hóa.",
      },
      {
        heading: "Gói Cao Cấp — 890.000đ",
        body: "Toàn bộ tính năng Tiêu Chuẩn + album ảnh chất lượng cao, nhạc nền, link cặp đôi tự chỉnh sửa nội dung.",
      },
    ],
  },
  contact: {
    heroTitle: "Liên hệ tư vấn",
    heroSubtitle: "Để lại số điện thoại và yêu cầu, studio sẽ liên hệ lại trong vòng 30 phút.",
    sections: [],
  },
};
