import Link from "next/link";
import { PLAN_NAMES, QUOTA_GB, type Agency, type PurchaseRequest } from "@wedding/license-worker/types";
import { health, money, usedGb, viDate } from "@ops/lib/agency";
import { central } from "@ops/lib/central";

const FILTERS = [["", "đại lý"], ["expiry", "sắp hoặc đã hết hạn"], ["action", "cần xử lý"]] as const;

export default async function AgenciesPage({ searchParams }: { searchParams: Promise<{ loc?: string }> }) {
  const { loc = "" } = await searchParams;
  const now = new Date();
  const [agencies, orders] = await Promise.all([central<Agency[]>("GET", "agencies"), central<PurchaseRequest[]>("GET", "orders")]);
  const all = agencies.map((a) => ({ ...a, health: health(a, now) }));
  const group = (key: string) => all.filter((a) => !key || a.health.attention === key);
  const list = group(loc);
  const sold = orders.filter((o) => o.state === "approved").reduce((sum, o) => sum + o.price, 0);
  return (
    <>
      <div className="top">
        <h1>Đại lý</h1>
        <Link className="btn" href="/agencies/new">
          Thêm đại lý
        </Link>
      </div>
      <nav className="so" aria-label="Tổng quan">
        {FILTERS.map(([key, label]) => (
          <Link key={key} href={key ? `/?loc=${key}` : "/"} aria-current={key === loc ? "true" : undefined}>
            <b>{group(key).length}</b>
            {label}
          </Link>
        ))}
        <Link href="/orders">
          <b>{orders.filter((o) => o.state === "pending").length}</b>
          đơn mua chờ duyệt
        </Link>
        <Link href="/orders">
          <b>{money(sold)}</b>
          tiền bán mẫu đã duyệt
        </Link>
      </nav>
      {list.length > 0 ? (
        <table className="xep">
          <thead>
            <tr>
              <th>Đại lý</th>
              <th>Gói</th>
              <th>Hết hạn</th>
              <th>Ảnh đã dùng</th>
              <th>Tình trạng</th>
            </tr>
          </thead>
          <tbody>
            {list.map((a) => (
              <tr key={a.id}>
                <td>
                  <Link className="link ten" href={`/agencies/${a.id}`}>
                    {a.name}
                  </Link>
                  <br />
                  <span className="muted small">{a.domain}</span>
                </td>
                <td data-nhan="Gói">{PLAN_NAMES[a.plan]}</td>
                <td data-nhan="Hết hạn">{viDate(a.expiresOn)}</td>
                <td data-nhan="Ảnh đã dùng">
                  {usedGb(a)} / {QUOTA_GB[a.plan]} GB
                </td>
                <td data-nhan="Tình trạng">
                  <span className={`tag ${a.health.tone}`}>{a.health.label}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="empty">
          <h2>{all.length ? "Không có đại lý nào trong nhóm này" : "Chưa có đại lý nào"}</h2>
          <p>{all.length ? "Bấm ô đầu tiên để xem đủ danh sách." : "Thêm đại lý đầu tiên để tạo site cho họ."}</p>
        </div>
      )}
    </>
  );
}
