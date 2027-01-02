/** Câu khách đồng ý khi để lại số điện thoại. Cũng là câu được lưu lại (BR23). */
export const leadConsent = (studio: string): string => `Tôi đồng ý để ${studio} lưu tên, số điện thoại và gọi lại tư vấn làm thiệp.`;

/** Số di động hoặc số bàn ở Việt Nam, bỏ qua dấu cách và dấu chấm. */
export const isPhone = (text: string): boolean => /^(0|\+?84)\d{9,10}$/.test(text.replace(/[\s.()-]/g, ""));

export type LeadField = "name" | "phone" | "agreed";

/** Ô đầu tiên chưa đúng, hoặc null. Dùng ở cả trình duyệt và máy chủ. */
export function leadProblem(lead: { name: string; phone: string; agreed: boolean }): { field: LeadField; message: string } | null {
  const name = lead.name.trim();
  if (!name || name.length > 80) return { field: "name", message: "Nhập tên của bạn." };
  if (!isPhone(lead.phone)) return { field: "phone", message: "Nhập số điện thoại đủ 10 số." };
  if (!lead.agreed) return { field: "agreed", message: "Đánh dấu đồng ý để studio được gọi lại." };
  return null;
}
