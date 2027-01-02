import { headers } from "next/headers";
import { composeCard, findTemplate, toPhotoAssets, type CardView, type InvitationContent } from "@wedding/core";
import { getContainer } from "@web/composition";

/** Ghép nội dung, ảnh và mẫu thành dữ liệu để dựng thiệp. */
export async function loadCard(invitationId: string, templateKey: string, content: InvitationContent): Promise<CardView> {
  const c = getContainer();
  const template = findTemplate(templateKey);
  if (!template) throw new Error(`Không có mẫu ${templateKey} trong phiên bản này`);
  const [assets, profile] = await Promise.all([c.mediaStore.listByInvitation(invitationId), c.agencyProfile.get()]);
  return composeCard(content, toPhotoAssets(assets), template, { now: c.clock.now(), studio: { name: profile.name, url: "/" } });
}

/** Địa chỉ site mà khách đang mở, để ảnh chia sẻ có đường dẫn đầy đủ. */
export async function siteOrigin(): Promise<URL> {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (/^(localhost|127\.)/.test(host) ? "http" : "https");
  return new URL(`${proto}://${host}`);
}
