import { notFound } from "next/navigation";
import { getContainer } from "@web/composition";
import { GuestList } from "@web/components/admin/guest-list";
import { InvitationHeader } from "@web/components/admin/invitation-header";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ moi?: string }> };

export default async function GuestsPage({ params, searchParams }: Props) {
  const [{ id }, { moi }] = await Promise.all([params, searchParams]);
  const c = getContainer();
  const invitation = await c.invitations.byId(id, c.agencyId);
  if (!invitation) notFound();
  const guests = await c.guests.list(id);
  return (
    <div className="adm">
      <InvitationHeader invitation={invitation} tab="guests" />
      {invitation.published ? (
        <GuestList
          id={id}
          slug={invitation.slug}
          justPublished={moi === "1"}
          guests={guests.map((g) => ({ name: g.name, key: g.key, opened: g.firstOpenedAt !== null }))}
        />
      ) : (
        <div className="empty">
          <h2>Xuất bản thiệp để lấy link mời</h2>
          <p>Khi còn là nháp, khách mở link sẽ không thấy gì.</p>
          <a className="btn" href={`/admin/invitations/${id}`}>
            Về phần nội dung
          </a>
        </div>
      )}
    </div>
  );
}
