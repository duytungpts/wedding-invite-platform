import { beforeEach, describe, expect, it } from "vitest";
import { FixedClock } from "@wedding/core/testing";
import { CentralEntitlements, OFFLINE_GRACE_MS, REFRESH_MS, type EntitlementSnapshot } from "@web/adapters/license";

const START = new Date("2027-04-01T00:00:00Z").getTime();
const GB = 1024 ** 3;
let clock: FixedClock;
let saved: EntitlementSnapshot | null;
let calls: Request[];
let answer: () => Response | Promise<Response>;

const at = (ms: number) => clock.setTo(new Date(START + ms));
const down = () => {
  throw new Error("mất mạng");
};
const reply = (over: Record<string, unknown> = {}) => () =>
  Response.json({ status: "active", plan: "basic", expiresAt: new Date(START + 365 * 86400_000).toISOString(), quotaGb: 5, templates: [{ id: "khoi-mau", source: "plan" }], ...over });
const PRO = { plan: "pro", quotaGb: 15, templates: [{ id: "khoi-mau", source: "plan" }, { id: "mot-net", source: "plan" }] };
/** Mỗi lần gọi là một lần khởi động lại site: bộ nhớ trống, CSDL còn. */
const boot = () =>
  new CentralEntitlements({
    url: "https://trung-tam.example.com/",
    licenseKey: "lic-1",
    clock,
    usedBytes: async () => 2048,
    snapshots: { get: async () => saved, save: async (s) => void (saved = s) },
    fetchImpl: async (url, init) => {
      calls.push(new Request(url as string, init));
      return answer();
    },
  });

beforeEach(() => {
  clock = new FixedClock(new Date(START));
  saved = null;
  calls = [];
  answer = reply();
});

describe("quyền dùng của site", () => {
  it("đổi gói thì site có mẫu và dung lượng mới sau 5 phút, không cần khởi động lại", async () => {
    const v = boot();
    expect(await v.entitlements()).toMatchObject({ plan: "basic", quotaBytes: 5 * GB, templates: ["khoi-mau"] });
    answer = reply(PRO);
    at(REFRESH_MS - 1);
    expect((await v.entitlements()).plan).toBe("basic");
    expect(calls).toHaveLength(1);
    at(REFRESH_MS);
    expect(REFRESH_MS).toBe(5 * 60_000);
    expect(await v.entitlements()).toMatchObject({ plan: "pro", quotaBytes: 15 * GB, templates: ["khoi-mau", "mot-net"] });
  });

  it("nhớ nguồn của mẫu đã mua và được tặng, kể cả khi mất kết nối", async () => {
    answer = reply({ templates: [{ id: "khoi-mau", source: "plan" }, { id: "cham", source: "bought" }, { id: "mot-net", source: "gift" }] });
    await boot().status();
    answer = down;
    expect(await boot().entitlements()).toMatchObject({ templates: ["khoi-mau", "cham", "mot-net"], owned: { cham: "bought", "mot-net": "gift" } });
  });

  it("vừa nhận thêm mẫu thì hỏi lại ngay, không lấy kết quả của lượt hỏi cũ", async () => {
    const v = boot();
    let release = () => {};
    answer = () => new Promise<Response>((done) => (release = () => done(reply()())));
    const old = v.entitlements();
    await expect.poll(() => calls.length).toBe(1);
    const forgotten = v.forget();
    release();
    await Promise.all([old, forgotten]);
    answer = reply(PRO);
    expect((await v.entitlements()).templates).toEqual(["khoi-mau", "mot-net"]);
  });

  it("mã của site nằm trong header, kèm dung lượng ảnh đã dùng", async () => {
    await boot().status();
    expect(calls[0]!.url).toBe("https://trung-tam.example.com/v1/entitlements");
    expect(calls[0]!.headers.get("authorization")).toBe("Bearer lic-1");
    expect(calls[0]!.headers.get("x-used-bytes")).toBe("2048");
  });

  it("nhiều khách mở cùng lúc chỉ hỏi trung tâm một lần", async () => {
    const v = boot();
    await Promise.all([v.status(), v.entitlements(), v.status()]);
    expect(calls).toHaveLength(1);
  });

  it("mất kết nối và khởi động lại: đủ mẫu, dùng được đến hết 30 ngày", async () => {
    answer = reply(PRO);
    await boot().status();
    answer = down;
    at(OFFLINE_GRACE_MS);
    expect(await boot().entitlements()).toMatchObject({ status: "grace", plan: "pro", templates: ["khoi-mau", "mot-net"] });
    at(OFFLINE_GRACE_MS + 1);
    // Quá 30 ngày thì khóa chỉnh sửa, website vẫn còn mẫu
    expect(await boot().entitlements()).toMatchObject({ status: "lapsed", templates: ["khoi-mau", "mot-net"] });
  });

  it("có mạng lại thì nhận ra sau 5 phút", async () => {
    answer = down;
    const v = boot();
    expect(await v.status()).toBe("lapsed");
    answer = reply();
    at(REFRESH_MS);
    expect(await v.status()).toBe("active");
  });

  it("hết hạn đúng lúc, kể cả giữa hai lần hỏi hoặc khi mất kết nối", async () => {
    answer = reply({ expiresAt: new Date(START + 1000).toISOString() });
    const v = boot();
    expect(await v.status()).toBe("active");
    at(1000);
    expect(await v.status()).toBe("lapsed");
    answer = down;
    expect(await boot().status()).toBe("lapsed");
  });

  it("mã bị thu hồi thì khóa ngay, kể cả khi mất mạng sau đó, mẫu trên website vẫn còn", async () => {
    await boot().status();
    answer = () => new Response("", { status: 404 });
    expect(await boot().entitlements()).toMatchObject({ status: "lapsed", templates: ["khoi-mau"] });
    answer = down;
    expect(await boot().status()).toBe("lapsed");
  });

  it("trung tâm trả lỗi 500 hoặc trả sai dạng thì coi như mất kết nối", async () => {
    await boot().status();
    for (const bad of [() => new Response("", { status: 500 }), () => new Response("<html>"), () => Response.json({ ok: true }), reply({ templates: null }), reply({ expiresAt: "?" })]) {
      answer = bad;
      expect(await boot().entitlements()).toMatchObject({ status: "grace", templates: ["khoi-mau"] });
    }
  });
});
