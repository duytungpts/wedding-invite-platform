import { redirect } from "next/navigation";
import { CopyButton } from "@web/components/admin/store-button";
import { getContainer } from "@web/composition";
import { money, openStore } from "@web/lib/template-store";

/** Cách chuyển khoản cho yêu cầu đang chờ. Không còn yêu cầu chờ thì về kho mẫu. */
export default async function PaymentPage({ params }: { params: Promise<{ id: string }> }) {
  const [{ id }, store] = await Promise.all([params, openStore(getContainer())]);
  const item = "items" in store ? store.items.find((i) => i.id === id) : undefined;
  if (!("items" in store) || !item?.order) redirect("/admin/store");
  const { account } = store.view;
  const rows: [string, string][] = [
    ["Số tiền", money(item.order.price)],
    ["Nội dung chuyển khoản", item.order.code],
    ...(account ? ([["Ngân hàng", account.bank], ["Số tài khoản", account.number], ["Chủ tài khoản", account.holder]] as [string, string][]) : []),
  ];
  return (
    <div className="adm" style={{ maxWidth: 520 }}>
      <a className="link" href="/admin/store">
        Về kho mẫu
      </a>
      <h1 style={{ marginBottom: 8 }}>Chuyển khoản để mở mẫu</h1>
      <p style={{ marginBottom: 22 }}>Yêu cầu mua {item.name} đã được gửi. Mẫu mở trong vòng 5 phút sau khi nền tảng xác nhận đã nhận tiền.</p>
      <table data-testid="payment">
        <tbody>
          {rows.map(([label, value]) => (
            <tr key={label}>
              <td>{label}</td>
              <td>
                <b style={{ fontWeight: 600 }}>{value}</b>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {!account && <p className="warn">Liên hệ nền tảng để lấy số tài khoản nhận tiền.</p>}
      <div className="row" style={{ marginTop: 22 }}>
        <CopyButton text={item.order.code} label="Chép nội dung" said="Đã chép nội dung chuyển khoản." />
        <a className="btn ghost" href="/admin/store">
          Xong
        </a>
      </div>
    </div>
  );
}
