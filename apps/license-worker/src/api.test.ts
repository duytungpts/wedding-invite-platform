import { beforeEach, describe, expect, it } from "vitest";
import { handle, type Env } from "./index.ts";
import { openLocalDb } from "../scripts/sqlite.ts";
import type { Agency, EntitlementsReply, Template } from "./types.ts";

const TOKEN = "ma-quan-tri-thu";
let env: Env;
let now: Date;

async function call<T>(method: string, path: string, body?: unknown, token: string | null = TOKEN, headers: Record<string, string> = {}) {
  const res = await handle(
    new Request(`https://trung-tam.example.com${path}`, {
      method,
      headers: { ...(token === null ? {} : { authorization: `Bearer ${token}` }), ...headers },
      ...(body === undefined ? {} : { body: typeof body === "string" ? body : JSON.stringify(body) }),
    }),
    env,
    now,
  );
  return { status: res.status, data: (await res.json()) as T & { error?: string } };
}
const create = async (over: Record<string, unknown> = {}) =>
  (await call<Agency>("POST", "/v1/admin/agencies", { name: "Studio A", domain: "studioa.vn", email: "a@example.com", plan: "basic", ...over })).data;
const rights = (a: Agency, headers = {}) => call<EntitlementsReply>("GET", "/v1/entitlements", undefined, a.licenseKey, headers);
const usable = async (a: Agency) => (await rights(a)).data.templates.map((t) => t.id);
const get = async (id: string) => (await call<Agency>("GET", `/v1/admin/agencies/${id}`)).data;

beforeEach(() => {
  env = { DB: openLocalDb(":memory:"), ADMIN_API_TOKEN: TOKEN };
  now = new Date("2027-01-10T03:00:00Z");
});

describe("mã quản trị", () => {
  it("sai mã, thiếu mã hoặc chưa đặt mã thì không vào được", async () => {
    const a = await create();
    for (const token of ["sai", "", null, a.licenseKey]) expect((await call("GET", "/v1/admin/agencies", undefined, token)).status).toBe(401);
    env.ADMIN_API_TOKEN = "";
    expect((await call("GET", "/v1/admin/agencies", undefined, "")).status).toBe(401);
  });
});

describe("đại lý", () => {
  it("tạo hồ sơ có mã riêng, hạn 12 tháng, chưa bàn giao", async () => {
    const a = await create();
    expect(a).toMatchObject({ id: "studioa", plan: "basic", nextPlan: null, expiresOn: "2028-01-10", ready: false, blocked: false, usedBytes: 0, lastSeenAt: null });
    expect(a.licenseKey).toMatch(/^lic_[0-9a-f]{40}$/);
    expect((await call<Agency[]>("GET", "/v1/admin/agencies")).data).toEqual([a]);
  });
  it("mã đại lý lấy từ tên miền, trùng thì thêm số", async () => {
    expect((await create({ domain: "thiep.studio.vn" })).id).toBe("thiep-studio");
    expect((await create({ domain: "studio.com" })).id).toBe("studio");
    expect((await create({ domain: "studio.vn" })).id).toBe("studio-2");
  });
  it("tên miền viết hoa vẫn tính là trùng", async () => {
    await create();
    expect((await call("POST", "/v1/admin/agencies", { name: "B", domain: "StudioA.vn", email: "b@example.com", plan: "pro" })).status).toBe(409);
  });
  it("thông tin sai thì báo rõ, không tạo gì", async () => {
    for (const bad of [{ name: " " }, { domain: "khong-co-duoi" }, { domain: "a b.vn" }, { domain: "x.vn;rm" }, { email: "sai" }, { email: "a'b c@x.vn" }, { plan: "vip" }, { name: "A\nB" }]) {
      const r = await call("POST", "/v1/admin/agencies", { name: "S", domain: "s.vn", email: "s@example.com", plan: "basic", ...bad });
      expect(r.status, JSON.stringify(bad)).toBe(400);
      expect(r.data.error).toBeTruthy();
    }
    expect((await call("POST", "/v1/admin/agencies", "{hỏng")).status).toBe(400);
    expect((await call<Agency[]>("GET", "/v1/admin/agencies")).data).toEqual([]);
  });
});

describe("đổi gói và gia hạn", () => {
  const plan = (id: string, p: string) => call<Agency>("POST", `/v1/admin/agencies/${id}/plan`, { plan: p });
  it("nâng gói có ngay, hạ gói chờ kỳ gia hạn, chọn lại gói cũ thì bỏ việc hạ", async () => {
    const a = await create();
    expect((await plan(a.id, "ultra")).data).toMatchObject({ plan: "ultra", nextPlan: null });
    expect((await plan(a.id, "basic")).data).toMatchObject({ plan: "ultra", nextPlan: "basic" });
    expect((await plan(a.id, "ultra")).data).toMatchObject({ plan: "ultra", nextPlan: null });
    expect((await plan(a.id, "vip")).status).toBe(400);
    expect((await plan("khong-co", "pro")).status).toBe(404);
  });
  it("gia hạn cộng 12 tháng từ hạn cũ và áp dụng gói đã chọn", async () => {
    const a = await create({ plan: "pro" });
    await plan(a.id, "basic");
    const r = await call<Agency>("POST", `/v1/admin/agencies/${a.id}/renew`, { expiresOn: a.expiresOn });
    expect(r.data).toMatchObject({ expiresOn: "2029-01-10", plan: "basic", nextPlan: null });
  });
  it("bấm gia hạn hai lần chỉ tính một", async () => {
    const a = await create();
    const renew = () => call("POST", `/v1/admin/agencies/${a.id}/renew`, { expiresOn: a.expiresOn });
    expect((await Promise.all([renew(), renew()])).map((r) => r.status).sort()).toEqual([200, 409]);
    expect((await get(a.id)).expiresOn).toBe("2029-01-10");
  });
  it("đã quá hạn thì tính 12 tháng từ hôm nay", async () => {
    const a = await create();
    now = new Date("2028-03-01T03:00:00Z");
    expect((await call<Agency>("POST", `/v1/admin/agencies/${a.id}/renew`, { expiresOn: a.expiresOn })).data.expiresOn).toBe("2029-03-01");
  });
});

describe("quyền dùng của site", () => {
  it("đổi gói thì lần hỏi sau có mẫu mới", async () => {
    await call("PATCH", "/v1/admin/templates/mot-net", { state: "on_sale" });
    const a = await create();
    expect(await usable(a)).toEqual(["khoi-mau"]);
    await call("POST", `/v1/admin/agencies/${a.id}/plan`, { plan: "pro" });
    expect((await rights(a)).data).toEqual({
      status: "active",
      plan: "pro",
      expiresAt: "2028-01-10T17:00:00.000Z",
      quotaGb: 15,
      templates: [{ id: "khoi-mau", source: "plan" }, { id: "mot-net", source: "plan" }],
    });
  });
  it("mã sai không đọc được gì, mã nằm trên đường dẫn không có tác dụng", async () => {
    const a = await create();
    expect((await call("GET", "/v1/entitlements", undefined, "lic_sai")).status).toBe(404);
    expect((await call("GET", `/v1/entitlements?key=${a.licenseKey}`, undefined, null)).status).toBe(401);
  });
  it("hết ngày cuối hoặc bị khóa thì báo hết hạn nhưng vẫn kèm danh sách mẫu", async () => {
    const a = await create();
    now = new Date("2028-01-10T16:59:59Z");
    expect((await rights(a)).data.status).toBe("active");
    now = new Date("2028-01-10T17:00:00Z");
    expect((await rights(a)).data).toMatchObject({ status: "lapsed", templates: [{ id: "khoi-mau" }] });
    now = new Date("2027-02-01T00:00:00Z");
    await call("POST", `/v1/admin/agencies/${a.id}/block`, { blocked: true });
    expect((await rights(a)).data.status).toBe("lapsed");
    await call("POST", `/v1/admin/agencies/${a.id}/block`, { blocked: false });
    expect((await rights(a)).data.status).toBe("active");
  });
  it("ghi lại lúc site hỏi và dung lượng ảnh đã dùng", async () => {
    const a = await create();
    await rights(a, { "x-used-bytes": "2048" });
    expect(await get(a.id)).toMatchObject({ usedBytes: 2048, lastSeenAt: now.toISOString() });
    await rights(a, { "x-used-bytes": "-5" });
    await rights(a);
    expect((await get(a.id)).usedBytes).toBe(2048);
  });
  it("chỉ báo bàn giao được khi site đã lấy quyền dùng", async () => {
    const a = await create();
    expect((await call("POST", `/v1/admin/agencies/${a.id}/ready`, {})).status).toBe(409);
    await rights(a);
    expect((await call<Agency>("POST", `/v1/admin/agencies/${a.id}/ready`, {})).data.ready).toBe(true);
  });
});

describe("danh mục mẫu", () => {
  const patch = (id: string, body: unknown) => call<Template>("PATCH", `/v1/admin/templates/${id}`, body);
  it("mẫu đang bán không chuyển lên quyền cao hơn, không về nháp", async () => {
    expect((await patch("khoi-mau", { required: "pro" })).status).toBe(409);
    expect((await patch("khoi-mau", { state: "draft" })).status).toBe(409);
    expect((await patch("khoi-mau", { state: "stopped" })).data.state).toBe("stopped");
    expect((await patch("khoi-mau", { required: "pro" })).status).toBe(409);
    expect((await patch("cham", { required: "basic", state: "on_sale" })).data).toEqual({ id: "cham", name: "Chạm", required: "basic", state: "on_sale", price: null, collections: [] });
  });
  it("mẫu ngừng bán thì đại lý vẫn dùng, mẫu nháp thì không", async () => {
    const a = await create();
    await patch("khoi-mau", { state: "stopped" });
    expect(await usable(a)).toEqual(["khoi-mau"]);
  });
  it("giá trị lạ hoặc mẫu không có thì từ chối", async () => {
    expect((await patch("khoi-mau", { state: "abc" })).status).toBe(400);
    expect((await patch("khoi-mau", {})).status).toBe(400);
    expect((await patch("khong-co", { state: "on_sale" })).status).toBe(404);
  });
  it("liệt kê theo thứ tự", async () => {
    expect((await call<Template[]>("GET", "/v1/admin/templates")).data.map((t) => t.id)).toEqual(["khoi-mau", "thu-son", "xep-lop", "mot-net", "song-hanh", "cham", "nhung-den", "eternal-champagne", "seoul-in-love", "wedding-editorial", "hy-su", "secret-garden", "la-vie-en-rose", "little-film", "love-gazette", "mediterranean-summer", "white-symphony"]);
  });
});

it("đường dẫn lạ trả 404", async () => {
  expect((await call("GET", "/v1/verify")).status).toBe(404);
  expect((await call("GET", "/v1/admin/xyz")).status).toBe(404);
  expect((await call("DELETE", "/v1/admin/agencies")).status).toBe(404);
});
