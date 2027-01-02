import { findTemplate, visibleTemplates, type AgencyProfile, type Entitlements, type TemplateManifest } from "@wedding/core";
import type { Container } from "@web/composition";

/** Mẫu được dùng theo quyền của site. Mẫu chưa có trong phiên bản phần mềm này thì bỏ qua. */
export const usableTemplates = (rights: Pick<Entitlements, "templates">): TemplateManifest[] =>
  rights.templates.flatMap((id) => findTemplate(id) ?? []);

/** Mẫu hiện trên website: được dùng và studio không tự ẩn. */
export async function siteTemplates(c: Container): Promise<TemplateManifest[]> {
  const [rights, profile]: [Entitlements, AgencyProfile] = await Promise.all([c.license.entitlements(), c.agencyProfile.get()]);
  return visibleTemplates(usableTemplates(rights), profile.hiddenTemplates);
}

/** Phần thông tin mẫu gửi xuống trình duyệt. */
export type TemplateChoice = Pick<TemplateManifest, "id" | "name" | "music" | "presets" | "colors" | "design"> & { maxPhotos: number };

export const toChoice = (t: TemplateManifest): TemplateChoice => ({
  id: t.id,
  name: t.name,
  music: t.music,
  presets: t.presets,
  ...(t.colors ? { colors: t.colors } : {}),
  ...(t.design ? { design: t.design } : {}),
  maxPhotos: t.album.max,
});
