import { describe, expect, it } from "vitest";
import { contactLinks } from "./contact";

describe("liên hệ trên website", () => {
  it("mục trống không hiện, số quốc tế đổi về số trong nước", () => {
    expect(contactLinks({ phone: "", zalo: "", address: "", facebook: "" })).toEqual([]);
    const links = contactLinks({ phone: "+84 981 234 567", zalo: "0981.234.567", address: "25 Trần Phú", facebook: "https://www.facebook.com/anhien/" });
    expect(links.map((l) => l.href)).toEqual([
      "tel:0981234567",
      "https://zalo.me/0981234567",
      "https://www.facebook.com/anhien/",
      "https://www.google.com/maps/search/?api=1&query=25%20Tr%E1%BA%A7n%20Ph%C3%BA",
    ]);
    expect(links[2]!.text).toBe("facebook.com/anhien");
  });
});
