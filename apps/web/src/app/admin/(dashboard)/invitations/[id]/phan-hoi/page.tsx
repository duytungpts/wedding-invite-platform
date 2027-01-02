import { notFound } from "next/navigation";
import { getContainer } from "@web/composition";
import { InvitationHeader } from "@web/components/admin/invitation-header";
import { ApproveWish, CopyReminder } from "@web/components/admin/reply-actions";

export const dynamic = "force-dynamic";

export default async function RepliesPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const c = getContainer();
  const invitation = await c.invitations.byId(id, c.agencyId);
  if (!invitation) notFound();
  const [responses, guests] = await Promise.all([c.guestResponses.listByInvitation(id), c.guests.list(id)]);

  const replies = responses.filter((r) => r.type === "rsvp");
  const coming = replies.filter((r) => r.attending);
  const people = coming.reduce((n, r) => n + r.partySize, 0);
  const waiting = responses.filter((r) => r.type === "wish" && !r.approved);
  const answered = new Set(replies.flatMap((r) => (r.source.kind === "guest" ? [r.source.guestId] : [])));
  const silent = guests.filter((g) => !answered.has(g.id));
  const { bride, groom } = (invitation.published?.content ?? invitation.draft).couple;

  return (
    <div className="adm">
      <InvitationHeader invitation={invitation} tab="replies" />
      {!invitation.published ? (
        <div className="empty">
          <h2>Chưa có phản hồi</h2>
          <p>Phản hồi xuất hiện ở đây sau khi thiệp được xuất bản và gửi cho khách.</p>
        </div>
      ) : (
        <div style={{ maxWidth: 860 }}>
          <div className="stats">
            {(
              [
                [people, "người sẽ đến"],
                [coming.length, "lời nhận tham dự"],
                [replies.length - coming.length, "lời báo vắng"],
                [silent.length, "khách chưa trả lời"],
              ] as const
            ).map(([n, label]) => (
              <p key={label}>
                <b>{n}</b>
                {label}
              </p>
            ))}
          </div>
          <section className="sec">
            <h2>Lời chúc chờ duyệt ({waiting.length})</h2>
            {waiting.length === 0 && <p className="muted">Không có lời chúc nào đang chờ.</p>}
            {waiting.map((w) => (
              <div className="wish" key={w.id}>
                <p>
                  “{w.message}”
                  <br />
                  <span className="muted small">{w.senderName}</span>
                </p>
                <ApproveWish invitationId={id} wishId={w.id} />
              </div>
            ))}
          </section>
          <section className="sec">
            <h2>Khách đã trả lời ({replies.length})</h2>
            {replies.length === 0 ? (
              <p className="muted">Chưa có ai trả lời.</p>
            ) : (
              <table>
                <tbody>
                  {replies.map((r) => (
                    <tr key={r.id}>
                      <td>
                        {r.senderName}
                        {r.source.kind === "anonymous" && (
                          <>
                            <br />
                            <span className="muted small">Từ link chung</span>
                          </>
                        )}
                      </td>
                      <td>{r.attending ? `Đến, ${r.partySize} người` : "Không đến được"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>
          <section className="sec">
            <h2>Khách chưa trả lời ({silent.length})</h2>
            {silent.length === 0 ? (
              <p className="muted">Mọi khách trong danh sách đã trả lời.</p>
            ) : (
              <>
                <p className="muted small">Chép tin nhắn rồi tự gửi qua Zalo.</p>
                <table>
                  <tbody>
                    {silent.map((g) => (
                      <tr key={g.id}>
                        <td>
                          {g.name}
                          <br />
                          <span className="muted small">{g.firstOpenedAt ? "Đã mở thiệp" : "Chưa mở"}</span>
                        </td>
                        <td>
                          <CopyReminder guest={g.name} couple={`${bride.name} và ${groom.name}`} path={`/thiep/${invitation.slug}?k=${g.key}`} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
