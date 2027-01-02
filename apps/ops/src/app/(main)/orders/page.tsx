import type { PaymentAccount, PurchaseRequest } from "@wedding/license-worker/types";
import { approveOrder, rejectOrder, saveAccount } from "@ops/app/actions";
import { ActionForm } from "@ops/components/action-form";
import { OrderState } from "@ops/components/order-state";
import { money, viDay } from "@ops/lib/agency";
import { central } from "@ops/lib/central";

export default async function OrdersPage() {
  const [orders, { account }] = await Promise.all([central<PurchaseRequest[]>("GET", "orders"), central<{ account: PaymentAccount | null }>("GET", "account")]);
  const waiting = orders.filter((o) => o.state === "pending");
  const handled = orders.filter((o) => o.state !== "pending");
  return (
    <>
      <h1 style={{ marginBottom: 22 }}>Đơn mua mẫu</h1>
      {!account && <p className="note">Chưa có tài khoản nhận tiền nên đại lý chưa biết chuyển vào đâu. Điền ở cuối trang này.</p>}
      {waiting.length > 0 ? (
        <>
          <p className="muted" style={{ marginBottom: 14 }}>Đối chiếu số tiền và nội dung chuyển khoản trong tài khoản ngân hàng trước khi duyệt.</p>
          <div className="wrap">
            <table className="xep" data-testid="waiting">
              <thead>
                <tr>
                  <th>Đại lý</th>
                  <th>Mẫu</th>
                  <th>Số tiền</th>
                  <th>Nội dung chuyển khoản</th>
                  <th>Ngày gửi</th>
                  <th>Xử lý</th>
                </tr>
              </thead>
              <tbody>
                {waiting.map((o) => (
                  <tr key={o.id}>
                    <td className="ten">{o.agencyName}</td>
                    <td data-nhan="Mẫu">{o.templateName}</td>
                    <td data-nhan="Số tiền">{money(o.price)}</td>
                    <td data-nhan="Nội dung chuyển khoản">
                      <b style={{ fontWeight: 600 }}>{o.code}</b>
                    </td>
                    <td data-nhan="Ngày gửi">{viDay(o.createdAt)}</td>
                    <td>
                      <div className="row" style={{ alignItems: "flex-start", }}>
                        <ActionForm action={approveOrder.bind(null, o.id)} confirm={`Đã nhận đủ ${money(o.price)} với nội dung ${o.code} chưa? Duyệt thì mẫu ${o.templateName} mở cho ${o.agencyName}.`}>
                          <button className="btn" aria-label={`Duyệt ${o.code}`}>
                            Duyệt
                          </button>
                        </ActionForm>
                        <details>
                          <summary className="btn bad">Từ chối</summary>
                          <ActionForm action={rejectOrder.bind(null, o.id)}>
                            <div className="f" style={{ margin: "12px 0 0", minWidth: 240 }}>
                              <label htmlFor={`ly-do-${o.id}`}>Lý do gửi cho đại lý</label>
                              <input id={`ly-do-${o.id}`} name="reason" maxLength={200} />
                            </div>
                            <button className="btn bad" style={{ marginTop: 10 }}>
                              Gửi lý do và từ chối
                            </button>
                          </ActionForm>
                        </details>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <div className="empty">
          <h2>Không có đơn chờ duyệt</h2>
          <p>Đơn mới hiện ở đây khi đại lý bấm Mua trong kho mẫu.</p>
        </div>
      )}
      <div className="hai">
      {handled.length > 0 && (
        <div>
          <h2>Đã xử lý</h2>
          <div className="wrap">
            <table className="xep" data-testid="handled">
              <tbody>
                {handled.map((o) => (
                  <tr key={o.id}>
                    <td className="ten">{o.agencyName}</td>
                    <td data-nhan="Mẫu">{o.templateName}</td>
                    <td data-nhan="Số tiền">{money(o.price)}</td>
                    <td data-nhan="Nội dung">{o.code}</td>
                    <td data-nhan="Ngày gửi">{viDay(o.createdAt)}</td>
                    <td>
                      <OrderState order={o} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      <div className="tk">
        <h2>Tài khoản nhận tiền</h2>
        <p className="muted small" style={{ marginBottom: 14 }}>
          Hiện cho đại lý sau khi họ gửi yêu cầu mua.
        </p>
        <ActionForm action={saveAccount}>
          {([["bank", "Ngân hàng"], ["number", "Số tài khoản"], ["holder", "Chủ tài khoản"]] as const).map(([name, label]) => (
            <div className="f" key={name}>
              <label htmlFor={name}>{label}</label>
              <input id={name} name={name} defaultValue={account?.[name]} maxLength={80} autoComplete="off" inputMode={name === "number" ? "numeric" : undefined} />
            </div>
          ))}
          <button className="btn o">Lưu tài khoản</button>
        </ActionForm>
      </div>
      </div>
    </>
  );
}
