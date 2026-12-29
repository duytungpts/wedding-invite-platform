import type { TemplateComponent } from "./types";
import { ClassicTemplate, KoreaTemplate, ModernTemplate } from "./templates";

export interface TemplateRegistration {
  id: string;
  component: TemplateComponent;
}

export const TEMPLATE_REGISTRY: readonly TemplateRegistration[] = [
  { id: "classic", component: ClassicTemplate },
  { id: "modern", component: ModernTemplate },
  { id: "korea", component: KoreaTemplate },
] as const;

export function getTemplate(id: string): TemplateRegistration | null {
  return TEMPLATE_REGISTRY.find((t) => t.id === id) ?? null;
}

export function templateIdsWithComponents(): string[] {
  return TEMPLATE_REGISTRY.map((t) => t.id);
}
