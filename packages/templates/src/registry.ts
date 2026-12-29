import type { TemplateComponent } from "./types";
import {
  ClassicTemplate,
  CoastalTemplate,
  ContemporaryTemplate,
  FloralTemplate,
  KoreaTemplate,
  MinimalTemplate,
  ModernTemplate,
  MountainTemplate,
  RoyalTemplate,
  VibrantTemplate,
  VietnamTemplate,
  VintageTemplate,
} from "./templates";

export interface TemplateRegistration {
  id: string;
  component: TemplateComponent;
}

export const TEMPLATE_REGISTRY: readonly TemplateRegistration[] = [
  { id: "classic", component: ClassicTemplate },
  { id: "modern", component: ModernTemplate },
  { id: "korea", component: KoreaTemplate },
  { id: "vibrant", component: VibrantTemplate },
  { id: "vintage", component: VintageTemplate },
  { id: "minimal", component: MinimalTemplate },
  { id: "floral", component: FloralTemplate },
  { id: "coastal", component: CoastalTemplate },
  { id: "mountain", component: MountainTemplate },
  { id: "contemporary", component: ContemporaryTemplate },
  { id: "royal", component: RoyalTemplate },
  { id: "vietnam", component: VietnamTemplate },
] as const;

export function getTemplate(id: string): TemplateRegistration | null {
  return TEMPLATE_REGISTRY.find((t) => t.id === id) ?? null;
}

export function templateIdsWithComponents(): string[] {
  return TEMPLATE_REGISTRY.map((t) => t.id);
}
