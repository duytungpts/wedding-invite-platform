import { describe, expect, it } from "vitest";
import { getTemplate, templateIdsWithComponents } from "./registry";

describe("registry (id → component)", () => {
  it("classic/modern/korea đều có component", () => {
    for (const id of ["classic", "modern", "korea"]) {
      const t = getTemplate(id);
      expect(t).not.toBeNull();
      expect(typeof t?.component).toBe("function");
    }
  });

  it("id lạ → null", () => {
    expect(getTemplate("khong-ton-tai")).toBeNull();
  });

  it("templateIdsWithComponents khớp 3 id M1", () => {
    expect(templateIdsWithComponents().sort()).toEqual(["classic", "korea", "modern"]);
  });
});
