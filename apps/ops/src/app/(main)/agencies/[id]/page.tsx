import Link from "next/link";
import { notFound } from "next/navigation";
import { PLAN_NAMES, PLANS, QUOTA_GB, type Agency, type AgencyOwned, type PurchaseRequest, type Template } from "@wedding/license-worker/types";
import { ActionForm } from "@ops/components/action-form";
import { CopyButton } from "@ops/components/copy-button";
import { OrderState } from "@ops/components/order-state";
import { createCommand, health, money, usedGb, viDate } from "@ops/lib/agency";
import { central, centralUrl } from "@ops/lib/central";
import { changePlan, giveTemplate, markReady, renew, revokeTemplate, setBlocked, verifySite } from "../../../actions";

const seen = (iso: string | null) =>
  iso ? new Date(iso).toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit", year: "numeric" }) : "Chưa lần nào";

export default async function AgencyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const a = (await central<Agency[]>("GET", "agencies")).find((x) => x.id === id);
  if (!a) notFound();
  const [extra, templates, orders] = await Promise.all([
    central<AgencyOwned>("GET", `agencies/${encodeURIComponent(id)}/owned`),
    central<Template[]>("GET", "templates"),
    central<PurchaseRequest[]>("GET", "orders"),
  ]);
  const state = health(a, new Date());
  const over = a.usedBytes > QUOTA_GB[a.plan] * 1024 ** 3;
  return (
    <>
      <Link className="link" href="/">
        Về danh sách
      </Link>
      <div className="top">
        <h1>{a.name}</h1>
        <span className={`tag ${state.tone}`}>{state.label}</span>
      </div>
      {!a.ready && <Setup agency={a} />}
      <div className="g2">
        <section>
          <h2>Hồ sơ</h2>
          <dl>
            <dt>Tên miền</dt>
            <dd>
              <a href={`${a.domain.startsWith("localhost") ? "http" : "https"}://${a.domain}`} target="_blank" rel="noopener">
                {a.domain}
              </a>
            </dd>
            <dt>Email</dt>
            <dd>{a.email}</dd>
            <dt>Mã đại lý</dt>
            <dd>{a.id}</dd>
            <dt>Ảnh đã dùng</dt>
            <dd>
              {usedGb(a)} / {QUOTA_GB[a.plan]} GB{over && ". Vượt hạn mức nên không tải thêm được, ảnh cũ giữ nguyên"}
            </dd>
            <dt>Site lấy quyền lần cuối</dt>
            <dd>{seen(a.lastSeenAt)}</dd>
          </dl>
        </section>
        <section>
          <h2>Gói và hạn dùng</h2>
          <dl>
            <dt>Gói</dt>
            <dd>
              {PLAN_NAMES[a.plan]}
              {a.nextPlan && `, chuyển xuống ${PLAN_NAMES[a.nextPlan]} khi gia hạn`}
            </dd>
            <dt>Hết hạn</dt>
            <dd>{viDate(a.expiresOn)}</dd>
          </dl>
          <ActionForm action={changePlan.bind(null, a.id)}>
            <div className="row">
              <label htmlFor="plan" style={{ margin: 0 }}>
                Đổi gói
              </label>
              <select key={a.nextPlan ?? a.plan} id="plan" name="plan" defaultValue={a.nextPlan ?? a.plan} style={{ width: "auto" }}>
                {PLANS.map((p) => (
                  <option key={p} value={p}>
                    {PLAN_NAMES[p]}
                  </option>
                ))}
              </select>
              <button className="btn o">Lưu gói</button>
            </div>
            <p className="muted small" style={{ marginTop: 10 }}>
              Nâng gói có hiệu lực ngay. Hạ gói áp dụng từ kỳ gia hạn.
            </p>
          </ActionForm>
          <div style={{ marginTop: 18 }}>
            <ActionForm action={renew.bind(null, a.id, a.expiresOn)} confirm={`Gia hạn ${a.name} thêm 12 tháng? Chỉ gia hạn khi đã nhận tiền.`}>
              <button className="btn">Gia hạn 12 tháng</button>
            </ActionForm>
          </div>
        </section>
      </div>
      <Extra agency={a} extra={extra} templates={templates} />
      {orders.some((o) => o.agencyId === a.id) && (
        <section>
          <h2>Đơn mua</h2>
          <div className="wrap">
            <table>
              <tbody>
                {orders
                  .filter((o) => o.agencyId === a.id)
                  .map((o) => (
                    <tr key={o.id}>
                      <td>{o.templateName}</td>
                      <td>{o.code}</td>
                      <td>{money(o.price)}</td>
                      <td>
                        <OrderState order={o} />
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
      <section>
        <h2>{a.blocked ? "Site đang bị khóa" : "Khóa site"}</h2>
        <p className="muted" style={{ marginBottom: 12 }}>
          Khi khóa, đại lý không tạo và sửa được thiệp. Khách mời vẫn mở được thiệp đã gửi.
        </p>
        <ActionForm action={setBlocked.bind(null, a.id, !a.blocked)} confirm={a.blocked ? undefined : `Khóa site của ${a.name}?`}>
          <button className={a.blocked ? "btn" : "btn bad"}>{a.blocked ? "Mở lại site" : "Khóa site"}</button>
        </ActionForm>
      </section>
    </>
  );
}

const SOURCES = { bought: "Đã mua", gift: "Lượt tặng của gói", given: "Nền tảng tặng" };

function Extra({ agency: a, extra, templates }: { agency: Agency; extra: AgencyOwned; templates: Template[] }) {
  const inPlan = (t: Template) => t.required !== "retail" && PLANS.indexOf(t.required) <= PLANS.indexOf(a.plan);
  const giveable = templates.filter((t) => t.state !== "draft" && !inPlan(t) && !extra.owned.some((o) => o.templateId === t.id));
  return (
    <section>
      <h2>Mẫu ngoài gói</h2>
      <p className="muted">
        {extra.giftsPerYear > 0 ? `Còn ${extra.giftsLeft} trên ${extra.giftsPerYear} lượt đại lý tự chọn mẫu tặng trong năm.` : "Gói này không có lượt tự chọn mẫu tặng."}
      </p>
      {extra.owned.length > 0 ? (
        <div className="wrap">
          <table data-testid="owned">
            <thead>
              <tr>
                <th>Mẫu</th>
                <th>Nguồn</th>
                <th>Ngày mở</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {extra.owned.map((o) => (
                <tr key={o.templateId}>
                  <td>{o.templateName}</td>
                  <td>
                    {SOURCES[o.source]}
                    {o.price !== null && `, ${money(o.price)}`}
                  </td>
                  <td>{viDate(o.grantedOn)}</td>
                  <td>
                    <ActionForm
                      action={revokeTemplate.bind(null, a.id, o.templateId)}
                      confirm={`Thu hồi ${o.templateName}? Đại lý không tạo được thiệp mới từ mẫu này, thiệp đã tạo vẫn dùng bình thường.${o.source === "gift" ? " Lượt tặng được trả lại." : ""}`}
                    >
                      <button className="btn bad" aria-label={`Thu hồi ${o.templateName}`}>
                        Thu hồi
                      </button>
                    </ActionForm>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p style={{ margin: "10px 0" }}>Chưa mua hoặc nhận tặng mẫu nào.</p>
      )}
      {giveable.length > 0 && (
        <div style={{ marginTop: 16 }}>
          <ActionForm action={giveTemplate.bind(null, a.id)}>
            <div className="row">
              <label htmlFor="template" style={{ margin: 0 }}>
                Tặng thêm mẫu
              </label>
              <select id="template" name="template" style={{ width: "auto" }}>
                {giveable.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
              <button className="btn o">Tặng</button>
            </div>
          </ActionForm>
        </div>
      )}
    </section>
  );
}

function Setup({ agency: a }: { agency: Agency }) {
  const command = createCommand(a, centralUrl(), process.env.WEB_IMAGE);
  return (
    <section style={{ borderTop: 0, paddingTop: 0 }}>
      <h2>Tạo site</h2>
      <ol className="todo">
        <li>
          Trỏ tên miền <b style={{ fontWeight: 600 }}>{a.domain}</b> về địa chỉ máy chủ, tại nơi đại lý mua tên miền.
        </li>
        <li>
          Chạy lệnh này trong thư mục dự án trên máy chủ. Lệnh in ra mật khẩu đăng nhập của đại lý một lần duy nhất.
          <pre className="cmd">{command.replace(a.licenseKey, "lic_…")}</pre>
          <CopyButton text={command} label="Chép lệnh" />
          <p className="muted small" style={{ marginTop: 8 }}>
            Lệnh chép ra có mã riêng của đại lý, đừng gửi cho người khác.
          </p>
        </li>
        <li>
          Kiểm tra site từ bên ngoài.
          <div style={{ marginTop: 10 }}>
            <ActionForm action={verifySite.bind(null, a.id)}>
              <button className="btn o">Kiểm tra site</button>
            </ActionForm>
          </div>
        </li>
        <li>
          Đăng nhập thử bằng tài khoản vừa tạo, rồi gửi tài khoản cho đại lý.
          <div style={{ marginTop: 10 }}>
            <ActionForm action={markReady.bind(null, a.id)}>
              <button className="btn">Đã đăng nhập được, đánh dấu bàn giao</button>
            </ActionForm>
          </div>
        </li>
      </ol>
    </section>
  );
}
