import { describe, expect, it } from "vitest";
import { templateIds } from "@wedding/core";
import { getTemplate, templateIdsWithComponents } from "./registry";

describe("registry (id → component)", () => {
  it("đủ 18 mẫu (12 cơ bản + 6 signature) đều có component và khớp 1-1 với @wedding/core", () => {
    const coreIds = templateIds();
    expect(coreIds).toHaveLength(18);
    for (const id of coreIds) {
      const t = getTemplate(id);
      expect(t).not.toBeNull();
      expect(typeof t?.component).toBe("function");
    }
    expect(templateIdsWithComponents().sort()).toEqual([...coreIds].sort());
  });

  it("id lạ → null", () => {
    expect(getTemplate("khong-ton-tai")).toBeNull();
  });
});
