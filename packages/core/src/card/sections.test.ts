import { describe, expect, it } from "vitest";
import { arrangeSections, VARIANTS, type SectionSetup } from "./sections";
import { TEMPLATES } from "./templates";
import { SECTIONS } from "../shared-kernel/content.schema";

const D: SectionSetup[] = [["hero", "arch"], ["invite", "formal"], ["story", "line"], ["thanks", "sign"]];
const ids = (layout?: Parameters<typeof arrangeSections>[0]["layout"]) => arrangeSections({ layout }, D).filter((s) => !s.hidden).map((s) => s.id);

describe("xếp phần của thiệp", () => {
  it("chưa chỉnh thì theo mẫu", () => expect(ids()).toEqual(["hero", "invite", "story", "thanks"]));
  it("theo thứ tự đã lưu, phần mở đầu luôn đứng đầu và không ẩn được", () => {
    expect(ids({ order: ["thanks", "hero", "story", "invite"], hidden: ["hero", "story"] })).toEqual(["hero", "thanks", "invite"]);
  });
  it("phần chưa có trong thứ tự đã lưu vẫn hiện, phần lạ hoặc lặp thì bỏ", () => {
    expect(ids({ order: ["thanks", "thanks", "gift", "invite"], hidden: [] })).toEqual(["hero", "thanks", "invite", "story"]);
  });
  it("kiểu lạ thì dùng kiểu của mẫu", () => {
    const at = (v: string) => arrangeSections({ look: { variants: { story: v } } }, D).find((s) => s.id === "story")!.variant;
    expect(at("polaroid")).toBe("polaroid");
    expect(at("khong-co")).toBe("line");
  });
  it("mẫu dựng theo phần có đủ mọi phần, mở đầu đứng trước, không mẫu nào trùng cách xếp", () => {
    const all = TEMPLATES.flatMap((t) => (t.design ? [t.design] : []));
    expect(all).toHaveLength(10);
    for (const d of all) {
      expect(d.sections.map(([id]) => id).sort()).toEqual([...SECTIONS].sort());
      expect(d.sections[0]![0]).toBe("hero");
      for (const [id, v] of d.sections) expect(Object.keys(VARIANTS[id])).toContain(v);
    }
    expect(new Set(all.map((d) => d.sections[0]![1])).size).toBe(10);
    expect(new Set(all.map((d) => JSON.stringify(d.sections))).size).toBe(10);
  });
});
