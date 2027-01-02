import { describe, expect, it } from "vitest";
import { visibleTemplates } from "./entities";

describe("mẫu hiện trên website", () => {
  const usable = Array.from({ length: 10 }, (_, i) => ({ id: `mau-${i}` }));
  it("bằng mẫu được dùng trừ mẫu tự ẩn, giữ thứ tự", () => {
    expect(visibleTemplates(usable, ["mau-0", "mau-la"]).map((t) => t.id)).toEqual(usable.slice(1).map((t) => t.id));
    expect(visibleTemplates(usable, [])).toHaveLength(10);
  });
});
