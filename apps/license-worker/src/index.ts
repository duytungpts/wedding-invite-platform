import { canRaise, endOfDay, giftYearStart, isUpgrade, today, usableTemplates } from "./rules.ts";
import * as store from "./store.ts";
import {
  GIFTS_PER_YEAR,
  PLANS,
  QUOTA_GB,
  type Agency,
  type AgencyOwned,
  type Collection,
  type EntitlementsReply,
  type PaymentAccount,
  type Plan,
  type PurchaseRequest,
  type StoreReply,
  type Template,
} from "./types.ts";

// Dịch vụ trung tâm: nơi giữ gói, hạn dùng, danh mục mẫu và đơn mua của mọi đại lý.
// Site đại lý hỏi quyền bằng mã của mình. Site chính dùng mã quản trị.

export interface Env {
  DB: store.Db;
  ADMIN_API_TOKEN: string;
}

class Refusal extends Error {
  readonly status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

const json = (data: unknown, status = 200) => Response.json(data, { status, headers: { "cache-control": "no-store" } });

const bearer = (req: Request) => req.headers.get("authorization")?.match(/^Bearer (.+)$/)?.[1]?.trim() ?? "";

async function sameSecret(a: string, b: string): Promise<boolean> {
  if (!a || !b) return false;
  const digest = async (s: string) => new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)));
  const [x, y] = await Promise.all([digest(a), digest(b)]);
  return x.reduce((diff, v, i) => diff | (v ^ y[i]!), 0) === 0;
}

const isPlan = (v: unknown): v is Plan => (PLANS as readonly unknown[]).includes(v);

async function readBody(req: Request): Promise<Record<string, unknown>> {
  const body: unknown = await req.json().catch(() => null);
  if (typeof body !== "object" || body === null) throw new Refusal(400, "Dữ liệu gửi lên không đọc được.");
  return body as Record<string, unknown>;
}

function newAgencyFields(body: Record<string, unknown>) {
  const text = (k: string) => (typeof body[k] === "string" ? (body[k] as string).trim() : "");
  const name = text("name").normalize("NFC");
  const domain = text("domain").toLowerCase();
  const email = text("email").toLowerCase();
  if (!name || name.length > 80 || /\p{Cc}/u.test(name)) throw new Refusal(400, "Nhập tên đại lý, tối đa 80 ký tự.");
  if (domain.length > 200 || !/^([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/.test(domain)) throw new Refusal(400, "Nhập tên miền, ví dụ tenstudio.vn.");
  if (email.length > 200 || !/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(email)) throw new Refusal(400, "Nhập email của đại lý.");
  if (!isPlan(body.plan)) throw new Refusal(400, "Chọn gói Basic, Pro hoặc Ultra.");
  return { name, domain, email, plan: body.plan };
}

async function createAgency(req: Request, env: Env, now: Date): Promise<Agency> {
  const fields = newAgencyFields(await readBody(req));
  if (await store.findAgency(env.DB, "domain", fields.domain)) throw new Refusal(409, "Tên miền này đã có đại lý khác dùng.");
  // Mã đại lý dùng làm tên cơ sở dữ liệu và tên thư mục trên máy chủ
  const base = fields.domain.split(".").slice(0, -1).join("-").slice(0, 28).replace(/-+$/, "");
  let id = base;
  for (let n = 2; await store.findAgency(env.DB, "id", id); n++) id = `${base}-${n}`;
  const licenseKey = `lic_${[...crypto.getRandomValues(new Uint8Array(20))].map((b) => b.toString(16).padStart(2, "0")).join("")}`;
  await store.insertAgency(env.DB, { id, licenseKey, ...fields }, now);
  return (await store.findAgency(env.DB, "id", id))!;
}

async function agencyAction(action: string, a: Agency, req: Request, env: Env, now: Date): Promise<Agency> {
  const body = await readBody(req);
  switch (action) {
    case "plan": {
      if (!isPlan(body.plan)) throw new Refusal(400, "Chọn gói Basic, Pro hoặc Ultra.");
      if (isUpgrade(a.plan, body.plan)) await store.setPlan(env.DB, a.id, body.plan, null);
      else await store.setPlan(env.DB, a.id, a.plan, body.plan === a.plan ? null : body.plan);
      break;
    }
    case "renew":
      if (body.expiresOn !== a.expiresOn || !(await store.renew(env.DB, a.id, a.expiresOn, now))) {
        throw new Refusal(409, "Hạn dùng vừa thay đổi. Tải lại trang để xem hạn mới rồi mới gia hạn tiếp.");
      }
      break;
    case "block":
      if (typeof body.blocked !== "boolean") throw new Refusal(400, "Thiếu trạng thái khóa.");
      await store.setFlag(env.DB, a.id, "blocked", body.blocked);
      break;
    case "ready":
      if (!a.lastSeenAt) throw new Refusal(409, "Site chưa kết nối được với dịch vụ trung tâm.");
      await store.setFlag(env.DB, a.id, "ready", true);
      break;
    case "give": {
      const t = (await store.listTemplates(env.DB)).find((x) => x.id === body.templateId);
      if (!t || t.state === "draft") throw new Refusal(409, "Chỉ tặng được mẫu đã mở bán.");
      if ((await usable(a, env)).some((x) => x.id === t.id)) throw new Refusal(409, "Đại lý đã có mẫu này.");
      await store.give(env.DB, a.id, t.id, now);
      break;
    }
    case "revoke":
      if (!(await store.revoke(env.DB, a.id, String(body.templateId), now))) throw new Refusal(409, "Mẫu này đã được thu hồi trước đó.");
      break;
    default:
      throw new Refusal(404, "Không có đường dẫn này.");
  }
  return (await store.findAgency(env.DB, "id", a.id))!;
}

async function changeTemplate(id: string, req: Request, env: Env): Promise<Template> {
  const body = await readBody(req);
  const current = (await store.listTemplates(env.DB)).find((t) => t.id === id);
  if (!current) throw new Refusal(404, "Không có mẫu này.");
  const { required = current.required, state = current.state, price = current.price, collections = current.collections } = body;
  if (["required", "state", "price", "collections"].every((k) => body[k] === undefined)) throw new Refusal(400, "Chưa chọn thay đổi nào.");
  if (!isPlan(required) && required !== "retail") throw new Refusal(400, "Quyền dùng không hợp lệ.");
  if (state !== "draft" && state !== "on_sale" && state !== "stopped") throw new Refusal(400, "Trạng thái không hợp lệ.");
  if (!canRaise(current, required)) throw new Refusal(409, "Mẫu đã bán không chuyển lên quyền cao hơn được, vì đại lý đang dùng sẽ mất mẫu.");
  if (state === "draft" && current.state !== "draft") throw new Refusal(409, "Mẫu đã bán không quay về nháp được. Chọn Ngừng bán.");
  if (required === "retail" && !isPrice(price)) throw new Refusal(400, "Nhập giá bán lẻ từ 1.000 đến 100.000.000 đồng.");
  const known = (await store.listCollections(env.DB)).map((c) => c.id);
  if (!Array.isArray(collections) || collections.some((c) => !known.includes(c))) throw new Refusal(400, "Bộ sưu tập không còn. Tải lại trang rồi chọn lại.");
  const next: Omit<Template, "name"> = { id, required, state, price: required === "retail" ? (price as number) : null, collections: known.filter((c) => collections.includes(c)) };
  await store.updateTemplate(env.DB, next);
  return { ...current, ...next };
}

const isPrice = (v: unknown): v is number => Number.isInteger(v) && (v as number) >= 1000 && (v as number) <= 100_000_000;

/** Ô chữ một dòng. Trống, quá dài hoặc có ký tự lạ thì trả null. */
function line(v: unknown, max: number): string | null {
  const s = typeof v === "string" ? v.trim().normalize("NFC") : "";
  return s && s.length <= max && !/\p{Cc}/u.test(s) ? s : null;
}

async function changeCollections(method: string, id: number | null, req: Request, env: Env): Promise<Collection[]> {
  const all = await store.listCollections(env.DB);
  const at = all.findIndex((c) => c.id === id);
  if (id !== null && at < 0) throw new Refusal(404, "Không có bộ sưu tập này.");
  const body = method === "DELETE" ? {} : await readBody(req);
  if (method === "DELETE") await store.removeCollection(env.DB, id!);
  else if (id !== null && body.up === true) {
    const ids = all.map((c) => c.id);
    ids.splice(Math.max(0, at - 1), 0, ...ids.splice(at, 1));
    await store.sortCollections(env.DB, ids);
  } else {
    const name = line(body.name, 40);
    if (!name) throw new Refusal(400, "Nhập tên bộ sưu tập, tối đa 40 ký tự.");
    if (all.some((c) => c.id !== id && c.name.toLowerCase() === name.toLowerCase())) throw new Refusal(409, "Đã có bộ sưu tập tên này.");
    await (id === null ? store.addCollection(env.DB, name) : store.renameCollection(env.DB, id, name));
  }
  return store.listCollections(env.DB);
}

async function changeAccount(req: Request, env: Env): Promise<PaymentAccount> {
  const body = await readBody(req);
  const bank = line(body.bank, 80);
  const holder = line(body.holder, 80);
  const number = typeof body.number === "string" ? body.number.replace(/\s/g, "") : "";
  if (!bank || !holder) throw new Refusal(400, "Nhập tên ngân hàng và tên chủ tài khoản.");
  if (!/^\d{6,20}$/.test(number)) throw new Refusal(400, "Số tài khoản gồm 6 đến 20 chữ số.");
  await store.saveAccount(env.DB, { bank, number, holder });
  return { bank, number, holder };
}

const findRequest = async (env: Env, id: number) => (await store.listRequests(env.DB)).find((r) => r.id === id);

async function orderAction(action: string, id: number, req: Request, env: Env, now: Date): Promise<PurchaseRequest> {
  if (action !== "approve" && action !== "reject") throw new Refusal(404, "Không có đường dẫn này.");
  if (!(await findRequest(env, id))) throw new Refusal(404, "Không có đơn này.");
  let done: boolean;
  if (action === "approve") done = await store.approveRequest(env.DB, id, now);
  else {
    const reason = line((await readBody(req)).reason, 200);
    if (!reason) throw new Refusal(400, "Nhập lý do để đại lý biết cần làm gì.");
    done = await store.closeRequest(env.DB, id, "rejected", reason, now);
  }
  if (!done) throw new Refusal(409, "Đơn này đã được xử lý hoặc đại lý đã hủy. Tải lại trang để xem.");
  return (await findRequest(env, id))!;
}

async function usable(a: Agency, env: Env): Promise<EntitlementsReply["templates"]> {
  const [all, owned] = await Promise.all([store.listTemplates(env.DB), store.listOwned(env.DB, a.id)]);
  const sources = new Map(owned.map((o) => [o.templateId, o.source === "bought" ? ("bought" as const) : ("gift" as const)]));
  return usableTemplates(a.plan, all, new Set(sources.keys())).map((t) => ({ id: t.id, source: sources.get(t.id) ?? "plan" }));
}

const giftYear = async (a: Agency, env: Env, now: Date) => giftYearStart(await store.giftTerm(env.DB, a.id), a.expiresOn, today(now));

async function ownedBy(a: Agency, env: Env, now: Date): Promise<AgencyOwned> {
  const [owned, from] = await Promise.all([store.listOwned(env.DB, a.id), giftYear(a, env, now)]);
  const giftsPerYear = GIFTS_PER_YEAR[a.plan];
  return { owned, giftsPerYear, giftsLeft: Math.max(0, giftsPerYear - owned.filter((o) => o.source === "gift" && o.grantedOn >= from).length) };
}

async function storeFor(a: Agency, env: Env, now: Date): Promise<StoreReply> {
  const [templates, collections, requests, account, mine, { giftsLeft, giftsPerYear }] = await Promise.all([
    store.listTemplates(env.DB),
    store.listCollections(env.DB),
    store.listRequests(env.DB, a.id),
    store.getAccount(env.DB),
    usable(a, env),
    ownedBy(a, env, now),
  ]);
  const items = templates.flatMap((t) => {
    const last = requests.find((r) => r.templateId === t.id);
    const order = last?.state === "pending" ? { id: last.id, code: last.code, price: last.price } : null;
    if (!order && (t.state !== "on_sale" || mine.some((m) => m.id === t.id))) return [];
    return [{
      id: t.id,
      name: t.name,
      required: t.required,
      price: t.price,
      collections: collections.filter((c) => t.collections.includes(c.id)).map((c) => c.name),
      order,
      rejected: last?.state === "rejected" ? last.reason : null,
    }];
  });
  return { collections: collections.map((c) => c.name), giftsLeft, giftsPerYear, account, items };
}

async function storeAction(action: string, templateId: string, a: Agency, env: Env, now: Date): Promise<Response> {
  if (a.blocked || endOfDay(a.expiresOn) <= now) throw new Refusal(403, "Site đã hết hạn. Gia hạn để mua hoặc nhận thêm mẫu.");
  const pending = async () => (await store.listRequests(env.DB, a.id)).find((r) => r.templateId === templateId && r.state === "pending");
  switch (action) {
    case "buy": {
      await store.requestPurchase(env.DB, a.id, templateId, now);
      const request = await pending();
      if (!request) throw new Refusal(409, "Mẫu này không còn bán lẻ hoặc bạn đã có rồi.");
      return json(request, 201);
    }
    case "gift":
      if (!(await store.useGift(env.DB, a.id, templateId, await giftYear(a, env, now), GIFTS_PER_YEAR[a.plan], now))) {
        throw new Refusal(409, "Không dùng được lượt tặng cho mẫu này. Tải lại trang để xem số lượt còn lại.");
      }
      return json(await ownedBy(a, env, now));
    case "cancel": {
      const request = await pending();
      if (!request || !(await store.closeRequest(env.DB, request.id, "cancelled", null, now))) throw new Refusal(409, "Yêu cầu này đã được xử lý. Tải lại trang để xem.");
      return json({ ...request, state: "cancelled" });
    }
    default:
      throw new Refusal(404, "Không có đường dẫn này.");
  }
}

/** Đại lý gọi bằng mã của site, đặt trong header. */
async function siteOwner(req: Request, env: Env): Promise<Agency> {
  const key = bearer(req);
  if (!key) throw new Refusal(401, "Thiếu mã của site.");
  const a = await store.findAgency(env.DB, "license_key", key);
  if (!a) throw new Refusal(404, "Mã của site không đúng.");
  return a;
}

async function entitlements(req: Request, env: Env, now: Date): Promise<EntitlementsReply> {
  const a = await siteOwner(req, env);
  const used = req.headers.get("x-used-bytes") ?? "";
  await store.recordVisit(env.DB, a.id, /^\d{1,15}$/.test(used) ? Number(used) : null, now);
  const expiresAt = endOfDay(a.expiresOn);
  return {
    status: a.blocked || expiresAt <= now ? "lapsed" : "active",
    plan: a.plan,
    expiresAt: expiresAt.toISOString(),
    quotaGb: QUOTA_GB[a.plan],
    templates: await usable(a, env),
  };
}

async function route(req: Request, env: Env, now: Date): Promise<Response> {
  const path = new URL(req.url).pathname;
  if (req.method === "GET" && path === "/health") return json({ ok: true });
  if (req.method === "GET" && path === "/v1/entitlements") return json(await entitlements(req, env, now));

  const parts = path.split("/").slice(1);
  if (parts[0] === "v1" && parts[1] === "store") {
    if (req.method === "GET" && parts.length === 2) return json(await storeFor(await siteOwner(req, env), env, now));
    if (req.method === "POST" && parts.length === 4) return storeAction(parts[3]!, parts[2]!, await siteOwner(req, env), env, now);
  }
  if (parts[0] !== "v1" || parts[1] !== "admin") throw new Refusal(404, "Không có đường dẫn này.");
  if (!(await sameSecret(bearer(req), env.ADMIN_API_TOKEN))) throw new Refusal(401, "Mã quản trị không đúng.");
  const [, , kind, id, action, ...rest] = parts;
  const call = `${req.method} ${kind}${id ? "/:id" : ""}${action ? (req.method === "GET" ? `/${action}` : "/:action") : ""}`;
  if (!rest.length) {
    if (call === "GET agencies") return json(await store.listAgencies(env.DB));
    if (call === "POST agencies") return json(await createAgency(req, env, now), 201);
    if (call === "GET templates") return json(await store.listTemplates(env.DB));
    if (call === "PATCH templates/:id") return json(await changeTemplate(id!, req, env));
    if (call === "GET collections") return json(await store.listCollections(env.DB));
    if (["POST collections", "PATCH collections/:id", "DELETE collections/:id"].includes(call)) return json(await changeCollections(req.method, id ? Number(id) : null, req, env));
    if (call === "GET orders") return json(await store.listRequests(env.DB));
    if (call === "POST orders/:id/:action") return json(await orderAction(action!, Number(id), req, env, now));
    if (call === "GET account") return json({ account: await store.getAccount(env.DB) });
    if (call === "PATCH account") return json(await changeAccount(req, env));
    if (call === "GET agencies/:id" || call === "POST agencies/:id/:action" || call === "GET agencies/:id/owned") {
      const agency = await store.findAgency(env.DB, "id", id!);
      if (!agency) throw new Refusal(404, "Không có đại lý này.");
      if (req.method === "GET" && action) return json(await ownedBy(agency, env, now));
      return json(action ? await agencyAction(action, agency, req, env, now) : agency);
    }
  }
  throw new Refusal(404, "Không có đường dẫn này.");
}

export async function handle(req: Request, env: Env, now = new Date()): Promise<Response> {
  try {
    return await route(req, env, now);
  } catch (err) {
    if (err instanceof Refusal) return json({ error: err.message }, err.status);
    console.error(err);
    return json({ error: "Dịch vụ trung tâm đang lỗi. Thử lại sau ít phút." }, 500);
  }
}

export default { fetch: (req: Request, env: Env) => handle(req, env) };
