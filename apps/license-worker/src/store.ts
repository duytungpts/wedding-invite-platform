import { addMonths, today } from "./rules.ts";
import type { Agency, AgencyOwned, Collection, PaymentAccount, Plan, PurchaseRequest, Template } from "./types.ts";

/** Phần của Cloudflare D1 mà dịch vụ này dùng. */
export interface Db {
  prepare(sql: string): Statement;
  /** Chạy lần lượt trong một giao dịch: lỗi ở câu nào thì bỏ hết. */
  batch(statements: Statement[]): Promise<{ meta: { changes: number } }[]>;
}
export interface Statement {
  bind(...values: (string | number | null)[]): Statement;
  first<T>(): Promise<T | null>;
  all<T>(): Promise<{ results: T[] }>;
  run(): Promise<{ meta: { changes: number } }>;
}

interface AgencyRow {
  id: string;
  license_key: string;
  name: string;
  domain: string;
  email: string;
  plan: Plan;
  next_plan: Plan | null;
  expires_on: string;
  term_from: string;
  blocked: number;
  ready: number;
  used_bytes: number;
  last_seen_at: string | null;
}

const toAgency = (r: AgencyRow): Agency => ({
  id: r.id,
  licenseKey: r.license_key,
  name: r.name,
  domain: r.domain,
  email: r.email,
  plan: r.plan,
  nextPlan: r.next_plan,
  expiresOn: r.expires_on,
  blocked: r.blocked === 1,
  ready: r.ready === 1,
  usedBytes: r.used_bytes,
  lastSeenAt: r.last_seen_at,
});

export async function listAgencies(db: Db): Promise<Agency[]> {
  return (await db.prepare("select * from agencies order by name").all<AgencyRow>()).results.map(toAgency);
}

export async function findAgency(db: Db, by: "id" | "license_key" | "domain", value: string): Promise<Agency | null> {
  const row = await db.prepare(`select * from agencies where ${by} = ?`).bind(value).first<AgencyRow>();
  return row && toAgency(row);
}

export async function insertAgency(db: Db, a: Pick<Agency, "id" | "licenseKey" | "name" | "domain" | "email" | "plan">, now: Date): Promise<void> {
  await db
    .prepare("insert into agencies (id, license_key, name, domain, email, plan, expires_on, term_from, created_at) values (?, ?, ?, ?, ?, ?, ?, ?, ?)")
    .bind(a.id, a.licenseKey, a.name, a.domain, a.email, a.plan, addMonths(today(now), 12), today(now), now.toISOString())
    .run();
}

export async function setPlan(db: Db, id: string, plan: Plan, nextPlan: Plan | null): Promise<void> {
  await db.prepare("update agencies set plan = ?, next_plan = ? where id = ?").bind(plan, nextPlan, id).run();
}

/** Trả false khi hạn đã đổi so với lúc người dùng nhìn thấy, ví dụ bấm hai lần. */
export async function renew(db: Db, id: string, seen: string, now: Date): Promise<boolean> {
  const late = seen < today(now);
  const from = late ? today(now) : seen;
  const { meta } = await db
    .prepare("update agencies set expires_on = ?, term_from = coalesce(?, term_from), plan = coalesce(next_plan, plan), next_plan = null where id = ? and expires_on = ?")
    .bind(addMonths(from, 12), late ? from : null, id, seen)
    .run();
  return meta.changes === 1;
}

export async function setFlag(db: Db, id: string, flag: "blocked" | "ready", on: boolean): Promise<void> {
  await db.prepare(`update agencies set ${flag} = ? where id = ?`).bind(on ? 1 : 0, id).run();
}

export async function recordVisit(db: Db, id: string, usedBytes: number | null, now: Date): Promise<void> {
  await db.prepare("update agencies set last_seen_at = ?, used_bytes = coalesce(?, used_bytes) where id = ?").bind(now.toISOString(), usedBytes, id).run();
}

export async function giftTerm(db: Db, agencyId: string): Promise<string> {
  return (await db.prepare("select term_from from agencies where id = ?").bind(agencyId).first<{ term_from: string }>())!.term_from;
}

export async function listTemplates(db: Db): Promise<Template[]> {
  const [rows, links] = await Promise.all([
    db.prepare("select id, name, required, state, price from templates order by sort").all<Omit<Template, "collections">>(),
    db
      .prepare("select template_id, collection_id from template_collections join collections c on c.id = collection_id order by c.sort, c.id")
      .all<{ template_id: string; collection_id: number }>(),
  ]);
  return rows.results.map((t) => ({ ...t, collections: links.results.filter((l) => l.template_id === t.id).map((l) => l.collection_id) }));
}

export async function updateTemplate(db: Db, t: Omit<Template, "name">): Promise<void> {
  await db.batch([
    db.prepare("update templates set required = ?, state = ?, price = ? where id = ?").bind(t.required, t.state, t.price, t.id),
    db.prepare("delete from template_collections where template_id = ?").bind(t.id),
    ...t.collections.map((c) => db.prepare("insert into template_collections (template_id, collection_id) values (?, ?)").bind(t.id, c)),
  ]);
}

// ---- Bộ sưu tập

export async function listCollections(db: Db): Promise<Collection[]> {
  return (await db.prepare("select id, name from collections order by sort, id").all<Collection>()).results.map((c) => ({ ...c }));
}

export async function addCollection(db: Db, name: string): Promise<void> {
  await db.prepare("insert into collections (name, sort) select ?, coalesce(max(sort), 0) + 1 from collections").bind(name).run();
}

export async function renameCollection(db: Db, id: number, name: string): Promise<void> {
  await db.prepare("update collections set name = ? where id = ?").bind(name, id).run();
}

export async function sortCollections(db: Db, ids: number[]): Promise<void> {
  await db.batch(ids.map((id, i) => db.prepare("update collections set sort = ? where id = ?").bind(i + 1, id)));
}

export async function removeCollection(db: Db, id: number): Promise<void> {
  await db.batch([
    db.prepare("delete from template_collections where collection_id = ?").bind(id),
    db.prepare("delete from collections where id = ?").bind(id),
  ]);
}

// ---- Yêu cầu mua và quyền dùng ngoài gói

interface RequestRow {
  id: number;
  agency_id: string;
  agency_name: string;
  template_id: string;
  template_name: string;
  price: number;
  state: PurchaseRequest["state"];
  reason: string | null;
  created_at: string;
}

/** Mới nhất trước. */
export async function listRequests(db: Db, agencyId?: string): Promise<PurchaseRequest[]> {
  const { results } = await db
    .prepare(
      `select r.*, a.name as agency_name, t.name as template_name
       from purchase_requests r join agencies a on a.id = r.agency_id join templates t on t.id = r.template_id
       where ?1 is null or r.agency_id = ?1 order by r.id desc`,
    )
    .bind(agencyId ?? null)
    .all<RequestRow>();
  return results.map((r) => ({
    id: r.id,
    code: `MAU${1000 + r.id}`,
    agencyId: r.agency_id,
    agencyName: r.agency_name,
    templateId: r.template_id,
    templateName: r.template_name,
    price: r.price,
    state: r.state,
    reason: r.reason,
    createdAt: r.created_at,
  }));
}

const NOT_OWNED = "not exists (select 1 from entitlements e where e.agency_id = ?1 and e.template_id = ?2 and e.revoked_at is null)";

/** Giá lấy từ danh mục ngay trong câu ghi. Đã có yêu cầu chờ thì không ghi thêm. */
export async function requestPurchase(db: Db, agencyId: string, templateId: string, now: Date): Promise<void> {
  await db
    .prepare(
      `insert into purchase_requests (agency_id, template_id, price, created_at)
       select ?1, t.id, t.price, ?3 from templates t
       where t.id = ?2 and t.required = 'retail' and t.state = 'on_sale' and ${NOT_OWNED}
       on conflict do nothing`,
    )
    .bind(agencyId, templateId, now.toISOString())
    .run();
}

/** Trả false khi yêu cầu không còn chờ duyệt. */
export async function closeRequest(db: Db, id: number, state: "rejected" | "cancelled", reason: string | null, now: Date): Promise<boolean> {
  const { meta } = await db
    .prepare("update purchase_requests set state = ?, reason = ?, done_at = ? where id = ? and state = 'pending'")
    .bind(state, reason, now.toISOString(), id)
    .run();
  return meta.changes === 1;
}

/** Cấp quyền và đóng yêu cầu trong một giao dịch. Trả false khi yêu cầu đã được xử lý trước đó. */
export async function approveRequest(db: Db, id: number, now: Date): Promise<boolean> {
  const done = await db.batch([
    db
      .prepare(
        `insert into entitlements (agency_id, template_id, source, request_id, granted_on)
         select agency_id, template_id, 'bought', id, ? from purchase_requests where id = ? and state = 'pending'
         on conflict do nothing`,
      )
      .bind(today(now), id),
    db.prepare("update purchase_requests set state = 'approved', done_at = ? where id = ? and state = 'pending'").bind(now.toISOString(), id),
  ]);
  return done[1]!.meta.changes === 1;
}

/** Kiểm số lượt và cấp quyền trong một câu, nên hai lần bấm cùng lúc không trừ sai. */
export async function useGift(db: Db, agencyId: string, templateId: string, yearFrom: string, limit: number, now: Date): Promise<boolean> {
  const { meta } = await db
    .prepare(
      `insert into entitlements (agency_id, template_id, source, granted_on)
       select ?1, t.id, 'gift', ?3 from templates t
       where t.id = ?2 and t.required = 'retail' and t.state = 'on_sale' and ${NOT_OWNED}
         and not exists (select 1 from purchase_requests r where r.agency_id = ?1 and r.template_id = ?2 and r.state = 'pending')
         and (select count(*) from entitlements g where g.agency_id = ?1 and g.source = 'gift' and g.revoked_at is null and g.granted_on >= ?4) < ?5`,
    )
    .bind(agencyId, templateId, today(now), yearFrom, limit)
    .run();
  return meta.changes === 1;
}

/** Chủ nền tảng tặng thêm. Yêu cầu mua đang chờ của mẫu này được hủy theo. */
export async function give(db: Db, agencyId: string, templateId: string, now: Date): Promise<void> {
  await db.batch([
    db
      .prepare("insert into entitlements (agency_id, template_id, source, granted_on) values (?, ?, 'given', ?) on conflict do nothing")
      .bind(agencyId, templateId, today(now)),
    db
      .prepare("update purchase_requests set state = 'cancelled', done_at = ? where agency_id = ? and template_id = ? and state = 'pending'")
      .bind(now.toISOString(), agencyId, templateId),
  ]);
}

export async function revoke(db: Db, agencyId: string, templateId: string, now: Date): Promise<boolean> {
  const { meta } = await db
    .prepare("update entitlements set revoked_at = ? where agency_id = ? and template_id = ? and revoked_at is null")
    .bind(now.toISOString(), agencyId, templateId)
    .run();
  return meta.changes === 1;
}

export async function listOwned(db: Db, agencyId: string): Promise<AgencyOwned["owned"]> {
  const { results } = await db
    .prepare(
      `select e.template_id as templateId, t.name as templateName, e.source, r.price, e.granted_on as grantedOn
       from entitlements e join templates t on t.id = e.template_id left join purchase_requests r on r.id = e.request_id
       where e.agency_id = ? and e.revoked_at is null order by e.id desc`,
    )
    .bind(agencyId)
    .all<AgencyOwned["owned"][number]>();
  return results.map((r) => ({ ...r }));
}

// ---- Tài khoản nhận tiền mua mẫu

export async function getAccount(db: Db): Promise<PaymentAccount | null> {
  const row = await db.prepare("select bank, number, holder from payment_account").first<PaymentAccount>();
  return row && { ...row };
}

export async function saveAccount(db: Db, a: PaymentAccount): Promise<void> {
  await db
    .prepare("insert into payment_account (id, bank, number, holder) values (1, ?, ?, ?) on conflict (id) do update set bank = excluded.bank, number = excluded.number, holder = excluded.holder")
    .bind(a.bank, a.number, a.holder)
    .run();
}
