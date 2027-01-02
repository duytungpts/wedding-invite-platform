import { findTemplate } from "@wedding/core";
import { StoreError, type StoreItem, type StoreView } from "@web/adapters/template-store";
import type { Container } from "@web/composition";

export const money = (dong: number): string => `${dong.toLocaleString("vi-VN")}đ`;

/** Kho mẫu để hiện cho studio, hoặc câu báo khi không mở được. Mẫu chưa có trong phiên bản phần mềm này thì bỏ qua. */
export async function openStore(c: Container): Promise<{ view: StoreView; items: StoreItem[] } | { error: string }> {
  if (!c.templateStore) return { error: "Site này đang chạy riêng, không nối với nền tảng nên không có kho mẫu." };
  try {
    const view = await c.templateStore.view();
    // Mẫu vừa được duyệt đã rời kho, nên trang Mẫu của tôi cũng phải thấy ngay
    await c.refreshRights();
    return { view, items: view.items.filter((i) => findTemplate(i.id)) };
  } catch (err) {
    if (err instanceof StoreError) return { error: err.message };
    throw err;
  }
}
