import Link from "next/link";
import { getContainer } from "@web/composition";
import { approveWishAction } from "../actions";

export const dynamic = "force-dynamic";

export default async function InvitationRsvpPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const container = getContainer();
  const invitation = await container.invitations.byId(id, container.agencyId);
  if (!invitation) {
    return <section><p>Không tìm thấy thiệp.</p><Link href="/admin">← Danh sách</Link></section>;
  }
  const responses = await container.guestResponses.listByInvitation(id);
  const summary = await container.summary.get(id);

  const rsvps = responses.filter((r) => r.type === "rsvp");
  const pendingWishes = responses.filter((r) => r.type === "wish" && !r.approved);
  const approvedWishes = responses.filter((r) => r.type === "wish" && r.approved);

  return (
    <section>
      <h1>
        RSVP & lời chúc — {invitation.couple.brideName} & {invitation.couple.groomName}
      </h1>
      <p>
        <Link href={`/admin/invitations/${id}`}>← Sửa thiệp</Link>
      </p>

      <div className="summary-row">
        <div className="summary-tile">
          <strong>{summary.rsvpYes}</strong>
          <span>Sẽ đến</span>
        </div>
        <div className="summary-tile">
          <strong>{summary.rsvpNo}</strong>
          <span>Vắng mặt</span>
        </div>
        <div className="summary-tile">
          <strong>{summary.wishes}</strong>
          <span>Lời chúc đã duyệt</span>
        </div>
      </div>

      <h2>Danh sách xác nhận</h2>
      {rsvps.length === 0 ? (
        <p>Chưa có ai xác nhận.</p>
      ) : (
        <table className="admin-table">
          <thead>
            <tr>
              <th>Người gửi</th>
              <th>Tham dự</th>
              <th>Số người</th>
              <th>Thời gian</th>
            </tr>
          </thead>
          <tbody>
            {rsvps.map((r) => (
              <tr key={r.id}>
                <td>
                  {r.senderName}
                  {r.source.kind === "guest" ? " · khách mời" : " · khách lạ"}
                </td>
                <td>{r.attending ? "Có mặt" : "Vắng"}</td>
                <td>{r.partySize}</td>
                <td>{r.createdAt.toISOString().slice(0, 16).replace("T", " ")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <h2>Lời chúc chờ duyệt ({pendingWishes.length})</h2>
      {pendingWishes.length === 0 ? (
        <p>Không có lời chúc chờ duyệt.</p>
      ) : (
        <ul className="wish-moderation">
          {pendingWishes.map((w) => (
            <li key={w.id}>
              <strong>{w.senderName}:</strong> {w.message}
              <form action={approveWishAction}>
                <input type="hidden" name="responseId" value={w.id} />
                <input type="hidden" name="invitationId" value={id} />
                <button type="submit">Duyệt</button>
              </form>
            </li>
          ))}
        </ul>
      )}

      <h2>Lời chúc đã duyệt ({approvedWishes.length})</h2>
      <ul className="wish-list">
        {approvedWishes.map((w) => (
          <li key={w.id}>
            <strong>{w.senderName}:</strong> {w.message}
          </li>
        ))}
      </ul>
    </section>
  );
}
