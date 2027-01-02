import { findTemplate, toDateTimeInputValue } from "@wedding/core";
import { getContainer } from "@web/composition";
import { callHref, zaloHref } from "@web/lib/contact";

export const dynamic = "force-dynamic";

const day = (at: Date) => toDateTimeInputValue(at).slice(0, 10).split("-").reverse().join("/");

export default async function LeadsPage() {
  const c = getContainer();
  const [leads, invitations] = await Promise.all([c.contactLeads.list(c.agencyId), c.invitations.listForAdmin(c.agencyId)]);
  const couples = new Map(invitations.map((i) => [i.id, i.coupleNames]));
  return (
    <div className="adm">
      <h1>Khách hỏi</h1>
      <p className="muted" style={{ margin: "6px 0 24px" }}>
        Người để lại số điện thoại trên website hoặc ở cuối thiệp cưới.
      </p>
      {leads.length === 0 ? (
        <div className="empty">
          <h2>Chưa có khách hỏi</h2>
          <p>Người gửi liên hệ từ website hoặc từ cuối thiệp sẽ hiện ở đây.</p>
          <a className="btn" href="/" target="_blank" rel="noopener">
            Xem website
          </a>
        </div>
      ) : (
        <table className="xep" data-testid="leads">
          <thead>
            <tr>
              <th>Khách</th>
              <th>Đến từ</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {leads.map((l) => {
              const template = l.templateId ? findTemplate(l.templateId) : null;
              return (
                <tr key={l.id}>
                  <td>
                    <b style={{ fontWeight: 500 }}>{l.name}</b>
                    <br />
                    <a className="link" style={{ whiteSpace: "nowrap" }} href={callHref(l.phone)}>
                      {l.phone}
                    </a>{" "}
                    <a className="link" style={{ marginLeft: 14, whiteSpace: "nowrap" }} href={zaloHref(l.phone)} target="_blank" rel="noopener">
                      Nhắn Zalo
                    </a>
                    {l.message && (
                      <p className="muted small" style={{ whiteSpace: "pre-line" }}>
                        {l.message}
                      </p>
                    )}
                  </td>
                  <td>
                    {l.sourceInvitationId ? `Thiệp ${couples.get(l.sourceInvitationId) ?? "đã xóa"}` : "Website"}
                    <br />
                    <span className="muted small">
                      {day(l.createdAt)}
                      {template && `, chọn mẫu ${template.name}`}
                    </span>
                  </td>
                  <td>
                    <a className="btn ghost" href={`/admin/invitations/new${template ? `?mau=${template.id}` : ""}`}>
                      Tạo thiệp
                    </a>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}
