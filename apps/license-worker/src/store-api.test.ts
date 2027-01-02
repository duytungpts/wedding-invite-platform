import { beforeEach, describe, expect, it } from "vitest";
import { handle, type Env } from "./index.ts";
import { openLocalDb } from "../scripts/sqlite.ts";
import type { Agency, AgencyOwned, Collection, EntitlementsReply, PurchaseRequest, StoreReply, Template } from "./types.ts";

// Kho mẫu bán lẻ và lượt tặng (BR25, BR26).
const TOKEN = "ma-quan-tri-thu";
let env: Env;
let now: Date;

async function call<T>(method: string, path: string, body?: unknown, token = TOKEN) {
  const res = await handle(
    new Request(`https://trung-tam.example.com/v1/${path}`, { method, headers: { authorization: `Bearer ${token}` }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) }),
    env,
    now,
  );
  return { status: res.status, data: (await res.json()) as T & { error?: string } };
}
const create = async (plan = "basic", name = "a") => (await call<Agency>("POST", "admin/agencies", { name, domain: `${name}.vn`, email: "a@example.com", plan })).data;
const patch = (id: string, body: unknown) => call<Template>("PATCH", `admin/templates/${id}`, body);
const view = async (a: Agency) => (await call<StoreReply>("GET", "store", undefined, a.licenseKey)).data;
const act = (a: Agency, id: string, what: string) => call<PurchaseRequest>("POST", `store/${id}/${what}`, undefined, a.licenseKey);
const rights = async (a: Agency) => (await call<EntitlementsReply>("GET", "entitlements", undefined, a.licenseKey)).data.templates;
const order = (id: number, what: string, body: unknown = {}) => call<PurchaseRequest>("POST", `admin/orders/${id}/${what}`, body);
const orders = async () => (await call<PurchaseRequest[]>("GET", "admin/orders")).data;
const agency = (a: Agency, what: string, body: unknown = {}) => call<Agency>("POST", `admin/agencies/${a.id}/${what}`, body);
const owned = async (a: Agency) => (await call<AgencyOwned>("GET", `admin/agencies/${a.id}/owned`)).data;
const PLAN = { id: "khoi-mau", source: "plan" };

beforeEach(async () => {
  env = { DB: openLocalDb(":memory:"), ADMIN_API_TOKEN: TOKEN };
  now = new Date("2027-01-10T03:00:00Z");
  await patch("cham", { required: "retail", price: 400_000, state: "on_sale" });
  await patch("mot-net", { required: "retail", price: 300_000, state: "on_sale" });
});

describe("danh mục bán lẻ", () => {
  it("mẫu bán lẻ phải có giá hợp lệ, về gói thì bỏ giá", async () => {
    expect((await patch("thu-son", { required: "retail" })).status).toBe(400);
    for (const price of [0, 999, 1.5, "400000", 100_000_001]) expect((await patch("thu-son", { required: "retail", price })).status).toBe(400);
    expect((await patch("thu-son", { required: "retail", price: 1000 })).data).toMatchObject({ required: "retail", price: 1000, state: "draft" });
    expect((await patch("thu-son", { required: "pro" })).data.price).toBeNull();
  });
  it("mẫu trong gói đã bán không chuyển thành bán lẻ", async () => {
    expect((await patch("khoi-mau", { required: "retail", price: 400_000 })).status).toBe(409);
  });
  it("bộ sưu tập: thêm, đổi tên, xếp lại, bỏ; mẫu trong bộ vẫn còn", async () => {
    const list = async () => (await call<Collection[]>("GET", "admin/collections")).data;
    const [release, vogue] = await list();
    expect((await call("POST", "admin/collections", { name: " new release " })).status).toBe(409);
    expect((await call("POST", "admin/collections", { name: " " })).status).toBe(400);
    const made = (await call<Collection[]>("POST", "admin/collections", { name: "Mùa hè" })).data.at(-1)!;
    expect((await call("PATCH", `admin/collections/${made.id}`, { name: "New Vogue" })).status).toBe(409);
    await call("PATCH", `admin/collections/${made.id}`, { name: "Mùa cưới" });
    await call("PATCH", `admin/collections/${made.id}`, { up: true });
    expect((await list()).map((c) => c.name)).toEqual(["New Release", "Mùa cưới", "New Vogue"]);
    expect((await patch("cham", { collections: [vogue!.id, release!.id] })).data.collections).toEqual([release!.id, vogue!.id]);
    expect((await patch("cham", { collections: [999] })).status).toBe(400);
    expect((await call("DELETE", `admin/collections/${release!.id}`)).status).toBe(200);
    expect((await call("DELETE", `admin/collections/${release!.id}`)).status).toBe(404);
    const t = (await call<Template[]>("GET", "admin/templates")).data.find((x) => x.id === "cham")!;
    expect(t).toMatchObject({ collections: [vogue!.id], price: 400_000 });
  });
});

describe("mua mẫu", () => {
  it("gửi yêu cầu, đổi giá, duyệt hai lần cùng lúc: giữ giá cũ, chỉ một quyền (AC25)", async () => {
    const a = await create();
    expect(await rights(a)).toEqual([PLAN]);
    const r = await act(a, "cham", "buy");
    expect(r).toMatchObject({ status: 201, data: { price: 400_000, code: "MAU1001", state: "pending", templateId: "cham" } });
    await patch("cham", { price: 900_000, state: "stopped" });
    expect((await view(a)).items.find((i) => i.id === "cham")).toMatchObject({ order: { price: 400_000, code: "MAU1001" } });
    expect((await Promise.all([order(1, "approve"), order(1, "approve")])).map((x) => x.status).sort()).toEqual([200, 409]);
    expect(await rights(a)).toEqual([PLAN, { id: "cham", source: "bought" }]);
    expect((await owned(a)).owned).toEqual([{ templateId: "cham", templateName: "Chạm", source: "bought", price: 400_000, grantedOn: "2027-01-10" }]);
    expect((await orders()).map((o) => [o.agencyName, o.templateName, o.state])).toEqual([["a", "Chạm", "approved"]]);
    expect((await view(a)).items.map((i) => i.id)).not.toContain("cham");
  });
  it("bấm mua nhiều lần chỉ có một yêu cầu", async () => {
    const a = await create();
    const all = await Promise.all([act(a, "cham", "buy"), act(a, "cham", "buy"), act(a, "cham", "buy")]);
    expect(new Set(all.map((r) => r.data.id)).size).toBe(1);
    expect(await orders()).toHaveLength(1);
  });
  it("không mua được mẫu trong gói, mẫu nháp, mẫu lạ, mẫu đã có hoặc khi site hết hạn", async () => {
    const a = await create();
    await patch("song-hanh", { required: "retail", price: 200_000 });
    for (const [id, status] of [["khoi-mau", 409], ["song-hanh", 409], ["khong-co", 409]] as const) expect((await act(a, id, "buy")).status, id).toBe(status);
    await agency(a, "give", { templateId: "cham" });
    expect((await act(a, "cham", "buy")).status).toBe(409);
    await agency(a, "block", { blocked: true });
    expect((await act(a, "mot-net", "buy")).status).toBe(403);
    expect(await orders()).toEqual([]);
  });
  it("từ chối cần lý do, đại lý thấy lý do và gửi lại được", async () => {
    const a = await create();
    await act(a, "cham", "buy");
    expect((await order(1, "reject", { reason: " " })).status).toBe(400);
    expect((await order(1, "reject", { reason: "Chưa thấy tiền" })).data.state).toBe("rejected");
    expect((await order(1, "approve")).status).toBe(409);
    expect((await view(a)).items.find((i) => i.id === "cham")).toMatchObject({ order: null, rejected: "Chưa thấy tiền" });
    expect((await act(a, "cham", "buy")).data.code).toBe("MAU1002");
    expect((await view(a)).items.find((i) => i.id === "cham")).toMatchObject({ rejected: null });
  });
  it("hủy rồi thì không duyệt được, duyệt rồi thì không hủy được, không hủy thay đại lý khác", async () => {
    const [a, b] = [await create(), await create("basic", "b")];
    await act(a, "cham", "buy");
    expect((await act(b, "cham", "cancel")).status).toBe(409);
    expect((await act(a, "cham", "cancel")).data.state).toBe("cancelled");
    expect((await order(1, "approve")).status).toBe(409);
    await act(a, "cham", "buy");
    await order(2, "approve");
    expect((await act(a, "cham", "cancel")).status).toBe(409);
    expect(await rights(b)).toEqual([PLAN]);
  });
  it("hạ gói vẫn giữ mẫu đã mua; thu hồi thì mất quyền và mua lại được", async () => {
    const a = await create("ultra");
    await act(a, "cham", "buy");
    await order(1, "approve");
    await agency(a, "plan", { plan: "basic" });
    await agency(a, "renew", { expiresOn: a.expiresOn });
    expect(await rights(a)).toEqual([PLAN, { id: "cham", source: "bought" }]);
    expect((await agency(a, "revoke", { templateId: "cham" })).status).toBe(200);
    expect((await agency(a, "revoke", { templateId: "cham" })).status).toBe(409);
    expect(await rights(a)).toEqual([PLAN]);
    expect((await act(a, "cham", "buy")).status).toBe(201);
  });
  it("mã sai hoặc mã của site không vào được phần của nhau", async () => {
    const a = await create();
    expect((await call("GET", "store", undefined, "sai")).status).toBe(404);
    expect((await call("GET", "admin/orders", undefined, a.licenseKey)).status).toBe(401);
    expect((await call("POST", "store/cham/approve", undefined, a.licenseKey)).status).toBe(404);
    expect((await order(99, "approve")).status).toBe(404);
  });
});

describe("kho mẫu của đại lý", () => {
  it("hiện mẫu đang bán chưa có quyền, mẫu gói cao ghi tên gói, không hiện mẫu nháp", async () => {
    await patch("song-hanh", { state: "on_sale" });
    const s = await view(await create());
    expect(s.items.map((i) => [i.id, i.required, i.price])).toEqual([["mot-net", "retail", 300_000], ["song-hanh", "pro", null], ["cham", "retail", 400_000]]);
    expect(s).toMatchObject({ collections: ["New Release", "New Vogue"], giftsLeft: 0, giftsPerYear: 0, account: null });
  });
  it("tài khoản nhận tiền nhập ở site chính, sai thì từ chối", async () => {
    const a = await create();
    const put = (body: unknown) => call("PATCH", "admin/account", body);
    expect((await put({ bank: "Ngân hàng thử", number: "12a", holder: "CHU NEN TANG" })).status).toBe(400);
    expect((await put({ bank: "", number: "123456", holder: "X" })).status).toBe(400);
    await put({ bank: "Ngân hàng thử", number: "0123 456 789", holder: "CHU NEN TANG" });
    await put({ bank: "Ngân hàng khác", number: "987654321", holder: "CHU NEN TANG" });
    expect((await view(a)).account).toEqual({ bank: "Ngân hàng khác", number: "987654321", holder: "CHU NEN TANG" });
  });
});

describe("lượt tặng theo gói", () => {
  it("còn một lượt, bấm hai mẫu cùng lúc: chỉ một mẫu mở (AC26)", async () => {
    const a = await create("pro");
    await patch("thu-son", { required: "retail", price: 200_000, state: "on_sale" });
    await act(a, "thu-son", "gift");
    expect((await view(a)).giftsLeft).toBe(1);
    expect((await Promise.all([act(a, "cham", "gift"), act(a, "mot-net", "gift")])).map((r) => r.status).sort()).toEqual([200, 409]);
    expect((await view(a)).giftsLeft).toBe(0);
    expect((await rights(a)).filter((t) => t.source === "gift")).toHaveLength(2);
  });
  it("gói Basic không có lượt; không dùng lượt cho mẫu gói cao, mẫu ngừng bán, mẫu đang chờ duyệt", async () => {
    expect((await act(await create(), "cham", "gift")).status).toBe(409);
    const a = await create("pro", "b");
    await patch("song-hanh", { required: "ultra", state: "on_sale" });
    expect((await act(a, "song-hanh", "gift")).status).toBe(409);
    await act(a, "cham", "buy");
    expect((await act(a, "cham", "gift")).status).toBe(409);
    await patch("mot-net", { state: "stopped" });
    expect((await act(a, "mot-net", "gift")).status).toBe(409);
    expect((await view(a)).giftsLeft).toBe(2);
  });
  it("sang năm sử dụng mới có đủ lượt, lượt cũ không cộng dồn; gia hạn sớm không thêm lượt", async () => {
    const a = await create("pro");
    await act(a, "cham", "gift");
    await agency(a, "renew", { expiresOn: a.expiresOn });
    expect((await view(a)).giftsLeft).toBe(1);
    now = new Date("2028-01-10T16:59:59Z");
    expect((await view(a)).giftsLeft).toBe(1);
    now = new Date("2028-01-10T17:00:00Z");
    expect((await view(a)).giftsLeft).toBe(2);
    expect((await rights(a)).map((t) => t.id)).toContain("cham");
  });
  it("chủ nền tảng tặng thêm không trừ lượt và hủy yêu cầu đang chờ; thu hồi mẫu tặng thì trả lượt", async () => {
    const a = await create("pro");
    await act(a, "cham", "buy");
    expect((await agency(a, "give", { templateId: "cham" })).status).toBe(200);
    expect((await agency(a, "give", { templateId: "cham" })).status).toBe(409);
    expect((await agency(a, "give", { templateId: "thu-son" })).status).toBe(409);
    expect((await orders())[0]!.state).toBe("cancelled");
    expect(await owned(a)).toMatchObject({ giftsLeft: 2, giftsPerYear: 2, owned: [{ source: "given", price: null }] });
    await act(a, "mot-net", "gift");
    await agency(a, "revoke", { templateId: "mot-net" });
    expect((await owned(a)).giftsLeft).toBe(2);
    expect(await rights(a)).toEqual([PLAN, { id: "cham", source: "gift" }]);
  });
});
