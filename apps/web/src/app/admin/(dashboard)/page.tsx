import Link from "next/link";
import { getContainer } from "@web/composition";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const container = getContainer();
  const rows = await container.invitations.listForAdmin(container.agencyId);

  return (
    <section>
      <h1>Danh sách thiệp</h1>
      {rows.length === 0 ? (
        <p>Chưa có thiệp nào. <Link href="/admin/invitations/new">Tạo thiệp đầu tiên →</Link></p>
      ) : (
        <table className="admin-table">
          <thead>
            <tr>
              <th>Cặp đôi</th>
              <th>Link</th>
              <th>Ngày cưới</th>
              <th>Trạng thái</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td>{row.coupleNames}</td>
                <td>
                  <code>/thiep/{row.slug}</code>
                </td>
                <td>{row.weddingDate}</td>
                <td>{row.status === "published" ? "Đã xuất bản" : "Nháp"}</td>
                <td>
                  <Link href={`/admin/invitations/${row.id}`}>Sửa</Link>
                  {" · "}
                  <Link href={`/admin/invitations/${row.id}/rsvp`}>RSVP</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
