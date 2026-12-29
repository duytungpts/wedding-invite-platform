import { describe, expect, it } from "vitest";
import { parseInvitationConfig } from "./template-config.schema";
import { TEMPLATE_REGISTRY, getTemplateDef } from "./template-registry";

describe("TEMPLATE_REGISTRY (data, không React)", () => {
  it("có đúng 3 mẫu M1 với id/name xác định", () => {
    expect(TEMPLATE_REGISTRY.map((t) => t.id)).toEqual(["classic", "modern", "korea"]);
    expect(getTemplateDef("classic")?.name).toBe("Cổ điển");
  });

  it("id lạ → null", () => {
    expect(getTemplateDef("nope")).toBeNull();
  });

  it("mọi defaultConfig đều pass qua parseInvitationConfig (tự nhất quán)", () => {
    for (const t of TEMPLATE_REGISTRY) {
      expect(() => parseInvitationConfig(t.defaultConfig)).not.toThrow();
    }
  });
});
