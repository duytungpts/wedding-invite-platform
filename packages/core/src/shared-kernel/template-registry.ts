import type { InvitationConfig } from "./template-config.schema";

// Registry DATA của template — id/name/defaultConfig, KHÔNG chứa React.
// packages/templates sẽ map id → component (Task 13); admin UI đọc data này từ Task 12.

export interface TemplateDef {
  id: string;
  name: string;
  defaultConfig: InvitationConfig;
}

function makeDefaultConfig(primary: string, secondary: string, fontTitle: string, fontBody: string): InvitationConfig {
  return {
    theme: { primary, secondary, fontTitle, fontBody },
    musicKey: null,
    sections: [
      { kind: "hero", title: "", subtitle: "Trân trọng kính mời", coverImage: "https://placehold.co/1080x1620" },
      { kind: "couple-info", brideName: "", groomName: "", intro: "" },
      { kind: "events", heading: "Thời gian & địa điểm" },
      { kind: "rsvp", heading: "Xác nhận tham dự" },
    ],
  };
}

export const TEMPLATE_REGISTRY: readonly TemplateDef[] = [
  { id: "classic", name: "Cổ điển", defaultConfig: makeDefaultConfig("#a63d5f", "#3d2b2e", "Playfair Display", "Be Vietnam Pro") },
  { id: "modern", name: "Hiện đại", defaultConfig: makeDefaultConfig("#0e7d6e", "#1c2422", "Space Grotesk", "Inter") },
  { id: "korea", name: "Korea", defaultConfig: makeDefaultConfig("#d48c94", "#3a3335", "Nanum Myeongjo", "Noto Sans KR") },
] as const;

export function getTemplateDef(id: string): TemplateDef | null {
  return TEMPLATE_REGISTRY.find((t) => t.id === id) ?? null;
}

export function templateIds(): string[] {
  return TEMPLATE_REGISTRY.map((t) => t.id);
}
