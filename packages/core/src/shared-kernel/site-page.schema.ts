import { z } from "zod";
import { ContentError } from "./content.schema";

export const SITE_PAGE_KEYS = ["home", "templates", "couples", "pricing", "contact"] as const;
export type SitePageKey = (typeof SITE_PAGE_KEYS)[number];

export const SITE_PAGE_LABELS: Record<SitePageKey, string> = {
  home: "Trang chủ",
  templates: "Mẫu thiệp",
  couples: "Cặp đôi",
  pricing: "Bảng giá",
  contact: "Liên hệ",
};

export const MAX_SECTIONS = 4;

export const SitePageSectionSchema = z.object({
  heading: z.string().trim().max(120),
  body: z.string().trim().max(1000),
});

export const SitePageContentSchema = z.object({
  heroTitle: z.string().trim().min(1).max(160),
  heroSubtitle: z.string().trim().max(400),
  sections: z
    .array(SitePageSectionSchema)
    .max(MAX_SECTIONS)
    .transform((list) => list.filter((s) => s.heading || s.body)),
});

export type SitePageSection = z.infer<typeof SitePageSectionSchema>;
export type SitePageContent = z.infer<typeof SitePageContentSchema>;

export function isSitePageKey(raw: string): raw is SitePageKey {
  return (SITE_PAGE_KEYS as readonly string[]).includes(raw);
}

export function parseSitePageContent(raw: unknown): SitePageContent {
  const r = SitePageContentSchema.safeParse(raw);
  if (!r.success) throw new ContentError(r.error.issues[0]!.path.join("."));
  return r.data;
}

export const DEFAULT_SITE_PAGES: Record<SitePageKey, SitePageContent> = {
  home: {
    heroTitle: "Thiệp cưới online của riêng hai bạn",
    heroSubtitle: "Khách bấm link là thấy ảnh cưới, ngày giờ, đường đi và trả lời có đến được không. Hai bạn chọn mẫu, phần còn lại studio làm.",
    sections: [
      { heading: "Gửi ảnh và thông tin", body: "Hai bạn gửi ảnh cưới, tên hai bên, ngày giờ và địa điểm." },
      { heading: "Soát thiệp", body: "Studio gửi link xem thử. Hai bạn đọc kỹ tên, ngày giờ rồi báo chỗ cần sửa." },
      { heading: "Mời khách", body: "Hai bạn nhận một link, gửi chung cho mọi người qua Zalo, Messenger hay tin nhắn. Muốn mời đích danh thì có link riêng." },
    ],
  },
  templates: {
    heroTitle: "Mẫu thiệp cưới",
    heroSubtitle: "Mẫu nào cũng hợp với mọi kiểu ảnh cưới, màu thiệp lấy theo ảnh của hai bạn.",
    sections: [],
  },
  couples: {
    heroTitle: "Những cặp đôi đã làm thiệp",
    heroSubtitle: "Hình ảnh được giới thiệu khi cặp đôi đồng ý.",
    sections: [],
  },
  pricing: {
    heroTitle: "Bảng giá",
    heroSubtitle: "Studio tư vấn gói phù hợp với ngày cưới và số khách của hai bạn.",
    sections: [
      { heading: "Thiệp online", body: "Liên hệ để nhận báo giá.\nMột mẫu thiệp, một link gửi cho mọi người." },
      { heading: "Chụp ảnh và thiệp", body: "Liên hệ để nhận báo giá.\nThiệp dùng ngay bộ ảnh vừa chụp." },
    ],
  },
  contact: {
    heroTitle: "Nhờ studio làm thiệp",
    heroSubtitle: "Để lại số điện thoại, studio sẽ gọi lại để nhận thông tin và ảnh cưới.",
    sections: [],
  },
};
