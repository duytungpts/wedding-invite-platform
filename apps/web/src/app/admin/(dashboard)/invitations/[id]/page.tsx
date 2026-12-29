import Link from "next/link";
import { toDateTimeInputValue } from "@wedding/core";
import { getContainer } from "@web/composition";
import { addGuestsAction, publishInvitationAction, updateInvitationAction } from "./actions";

export const dynamic = "force-dynamic";

function findSection(config: { sections: Array<{ kind: string }> }, kind: string) {
  return config.sections.find((s) => s.kind === kind);
}

export default async function InvitationEditorPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const container = getContainer();
  const invitation = await container.invitations.byId(id, container.agencyId);
  if (!invitation) {
    return <section><p>Không tìm thấy thiệp.</p><Link href="/admin">← Danh sách</Link></section>;
  }

  const hero = findSection(invitation.config, "hero") as
    | { kind: "hero"; title: string; subtitle: string; coverImage: string }
    | undefined;
  const coupleInfo = findSection(invitation.config, "couple-info") as
    | { kind: "couple-info"; brideName: string; groomName: string; intro: string }
    | undefined;
  const story = findSection(invitation.config, "story") as
    | { kind: "story"; heading: string; paragraphs: string[] }
    | undefined;
  const gallery = findSection(invitation.config, "gallery") as
    | { kind: "gallery"; images: string[] }
    | undefined;
  const eventsHeading = findSection(invitation.config, "events") as
    | { kind: "events"; heading: string }
    | undefined;

  return (
    <section>
      <h1>
        Thiệp {invitation.couple.brideName} & {invitation.couple.groomName}{" "}
        {invitation.status === "published" ? "· Đã xuất bản" : "· Nháp"}
      </h1>
      <p>
        <Link href={`/admin/invitations/${id}/rsvp`}>Xem RSVP & lời chúc →</Link>
        {" · "}
        <Link href={`/thiep/${invitation.slug.toString()}`} target="_blank">
          Mở thiệp ↗
        </Link>
      </p>
      {query.saved ? <p className="form-ok">Đã lưu.</p> : null}
      {query.published ? <p className="form-ok">Đã xuất bản thiệp.</p> : null}
      {query.guests ? <p className="form-ok">Đã thêm khách mời.</p> : null}
      {query.error ? <p className="form-error">{query.error}</p> : null}

      <form action={updateInvitationAction} className="form-stack">
        <input type="hidden" name="invitationId" value={id} />

        <h2>Thông tin cặp đôi</h2>
        <label>
          Tên cô dâu
          <input name="brideName" defaultValue={invitation.couple.brideName} />
        </label>
        <label>
          Tên chú rể
          <input name="groomName" defaultValue={invitation.couple.groomName} />
        </label>
        <label>
          Ngày cưới
          <input name="weddingDate" type="date" defaultValue={invitation.couple.weddingDate.valueOf()} />
        </label>

        <h2>Các lễ (nhà trai / nhà gái — để trống nếu không có)</h2>
        {[1, 2, 3].map((i) => {
          const ev = invitation.events[i - 1];
          return (
            <div key={i} className="event-row">
              <input name={`event-label-${i}`} placeholder={`Tên lễ ${i}`} defaultValue={ev?.fields.label ?? ""} />
              <input name={`event-datetime-${i}`} type="datetime-local" defaultValue={ev ? toDateTimeInputValue(ev.fields.datetime) : ""} />
              <input name={`event-location-${i}`} placeholder="Địa điểm" defaultValue={ev?.fields.location ?? ""} />
            </div>
          );
        })}
        <label>
          Tiêu đề mục lễ
          <input name="eventsHeading" defaultValue={eventsHeading?.heading ?? "Thời gian & địa điểm"} />
        </label>

        <h2>Nội dung thiệp</h2>
        <label>
          Tiêu đề mở đầu
          <input name="heroTitle" defaultValue={hero?.title ?? ""} />
        </label>
        <label>
          Dòng phụ mở đầu
          <input name="heroSubtitle" defaultValue={hero?.subtitle ?? ""} />
        </label>
        <label>
          Ảnh bìa (URL)
          <input name="coverImage" defaultValue={hero?.coverImage ?? ""} />
        </label>
        <label>
          Lời giới thiệu
          <textarea name="intro" rows={3} defaultValue={coupleInfo?.intro ?? ""} />
        </label>
        <label>
          Câu chuyện — tiêu đề
          <input name="storyHeading" defaultValue={story?.heading ?? ""} />
        </label>
        <label>
          Câu chuyện — mỗi đoạn một dòng
          <textarea name="storyText" rows={5} defaultValue={story?.paragraphs.join("\n") ?? ""} />
        </label>
        <label>
          Album ảnh — mỗi URL một dòng
          <textarea name="galleryImages" rows={4} defaultValue={gallery?.images.join("\n") ?? ""} />
        </label>
        <label>
          Nhạc nền (tên file trong thư viện, để trống nếu không dùng)
          <input name="musicKey" defaultValue={invitation.config.musicKey ?? ""} />
        </label>

        <button type="submit">Lưu nội dung</button>
      </form>

      <h2 id="guests">Danh sách khách mời ({invitation.guests.length})</h2>
      <form action={addGuestsAction} className="form-stack">
        <input type="hidden" name="invitationId" value={id} />
        <label>
          Thêm khách — mỗi tên một dòng
          <textarea name="guestNames" rows={4} />
        </label>
        <button type="submit">Thêm khách mời</button>
      </form>
      {invitation.guests.length > 0 ? (
        <ul className="guest-list">
          {invitation.guests.map((g) => (
            <li key={g.id}>
              {g.displayName}
              {g.firstOpenedAt ? " · đã mở thiệp" : ""}
            </li>
          ))}
        </ul>
      ) : null}

      {invitation.status !== "published" ? (
        <form action={publishInvitationAction} className="publish-row">
          <input type="hidden" name="invitationId" value={id} />
          <button type="submit">Xuất bản thiệp</button>
        </form>
      ) : null}
    </section>
  );
}
