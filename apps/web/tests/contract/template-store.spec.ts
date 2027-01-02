import { describe, expect, it } from "vitest";
import { CentralTemplateStore } from "@web/adapters/template-store";

const VIEW = { collections: ["New Release"], giftsLeft: 1, giftsPerYear: 2, account: null, items: [{ id: "cham", name: "Chạm", required: "retail", price: 400_000, collections: [], order: null, rejected: null }] };
let calls: Request[] = [];
const store = (answer: () => Response) =>
  new CentralTemplateStore({ url: "https://trung-tam.example.com/", licenseKey: "lic-1", fetchImpl: async (url, init) => (calls.push(new Request(url as string, init)), answer()) });

describe("kho mẫu ở trung tâm", () => {
  it("gọi bằng mã trong header, không gửi giá", async () => {
    calls = [];
    expect(await store(() => Response.json(VIEW)).view()).toEqual(VIEW);
    await store(() => Response.json({})).act("cham", "buy");
    expect(calls.map((r) => `${r.method} ${r.url}`)).toEqual(["GET https://trung-tam.example.com/v1/store", "POST https://trung-tam.example.com/v1/store/cham/buy"]);
    expect(calls[1]!.headers.get("authorization")).toBe("Bearer lic-1");
    expect(await calls[1]!.text()).toBe("");
  });
  it("mất mạng, lỗi máy chủ hoặc trả sai dạng: báo thử lại; bị từ chối: giữ lý do", async () => {
    const down = () => {
      throw new Error("mất mạng");
    };
    for (const bad of [down, () => new Response("", { status: 500 }), () => new Response("<html>"), () => Response.json({ error: "Mã của site không đúng." }, { status: 404 })]) {
      await expect(store(bad).view()).rejects.toMatchObject({ status: 503, message: expect.stringContaining("Thử lại") });
    }
    await expect(store(() => Response.json({ error: "Bạn đã có rồi." }, { status: 409 })).act("cham", "buy")).rejects.toMatchObject({ status: 409, message: "Bạn đã có rồi." });
  });
});
