import Link from "next/link";
import { MUSIC_REGISTRY, toDateTimeInputValue, type InvitationSection } from "@wedding/core";
import { getContainer } from "@web/composition";
import { MediaUploader } from "@web/components/admin/media-uploader";
import {
  addGuestsAction,
  createCoupleLinkAction,
  publishInvitationAction,
  updateInvitationAction,
} from "./actions";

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
    | Extract<InvitationSection, { kind: "couple-info" }>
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
  const giftQr = findSection(invitation.config, "gift-qr") as
    | {
        kind: "gift-qr";
        heading: string;
        bankName: string;
        accountNumber: string;
        accountHolder: string;
        qrImageUrl?: string;
        note?: string;
      }
    | undefined;
  const uploadedAssets = (await container.mediaStore.listByInvitation(id)).map((a) => ({
    id: a.id,
    key: a.key,
    bytes: a.bytes,
    variants: a.variants,
  }));

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-wed-ink">
          Thiệp {invitation.couple.brideName} & {invitation.couple.groomName}{" "}
          {invitation.status === "published" ? "· Đã xuất bản" : "· Nháp"}
        </h1>
        <p className="text-sm flex items-center gap-3">
          <Link href={`/admin/invitations/${id}/rsvp`} className="text-wed-accent font-medium no-underline hover:underline">
            Xem RSVP & lời chúc →
          </Link>
          <span>·</span>
          <Link href={`/thiep/${invitation.slug.toString()}`} target="_blank" className="text-wed-ink no-underline hover:underline">
            Mở thiệp ↗
          </Link>
        </p>
      </div>
      {query.saved ? <p className="form-ok">Đã lưu.</p> : null}
      {query.published ? <p className="form-ok">Đã xuất bản thiệp.</p> : null}
      {query.guests ? <p className="form-ok">Đã thêm khách mời.</p> : null}
      {query.error ? <p className="form-error">{query.error}</p> : null}

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-6 items-start">
      <div>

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
        {invitation.templateId === "red-vow" && (
          <>
            <label>Cha mẹ chú rể (mỗi người một dòng)
              <textarea name="groomParents" rows={2} defaultValue={coupleInfo?.groomParents} />
            </label>
            <label>Cha mẹ cô dâu (mỗi người một dòng)
              <textarea name="brideParents" rows={2} defaultValue={coupleInfo?.brideParents} />
            </label>
          </>
        )}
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
        {invitation.templateId === "red-vow" && (
          <p>Hai ảnh đầu là chân dung chú rể và cô dâu, tiếp theo là ảnh đôi. Ảnh cuối dùng cho lời cảm ơn.</p>
        )}
        <MediaUploader
          invitationId={id}
          initialAssets={uploadedAssets}
          initialGallery={gallery?.images ?? []}
        />
        <label>
          Nhạc nền
          <select name="musicKey" defaultValue={invitation.config.musicKey ?? ""}>
            <option value="">— Không dùng nhạc nền —</option>
            {MUSIC_REGISTRY.map((track) => (
              <option key={track.key} value={track.key}>
                {track.title}
              </option>
            ))}
          </select>
        </label>

        <h2>Hộp mừng cưới (QR chuyển khoản trực tiếp — để trống nếu không hiện)</h2>
        <label>
          Tiêu đề mục mừng cưới
          <input name="qrHeading" defaultValue={giftQr?.heading ?? "Hộp mừng cưới"} />
        </label>
        <div className="event-row">
          <input name="qrBankName" placeholder="Ngân hàng (vd: Vietcombank)" defaultValue={giftQr?.bankName ?? ""} />
          <input name="qrAccountNumber" placeholder="Số tài khoản" defaultValue={giftQr?.accountNumber ?? ""} />
          <input name="qrAccountHolder" placeholder="Tên chủ tài khoản" defaultValue={giftQr?.accountHolder ?? ""} />
        </div>
        <label>
          URL ảnh mã QR (tùy chọn — dùng URL ngoài hoặc /media/...)
          <input name="qrImageUrl" placeholder="https://... hoặc /media/..." defaultValue={giftQr?.qrImageUrl ?? ""} />
        </label>
        <label>
          Lời cảm ơn dưới QR (tùy chọn)
          <input name="qrNote" placeholder="Cảm ơn tình cảm của bạn!" defaultValue={giftQr?.note ?? ""} />
        </label>

        <label style={{ display: "flex", flexDirection: "row", alignItems: "center", gap: "0.5rem" }}>
          <input
            type="checkbox"
            name="showcase"
            defaultChecked={invitation.showcase}
            data-testid="showcase-checkbox"
          />
          <span>Hiện ở trang Cặp đôi (showcase công khai sau khi xuất bản)</span>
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

      <h2 id="couple-link">Link sửa nội dung cho cặp đôi (hiệu lực 30 ngày)</h2>
      <form action={createCoupleLinkAction} className="form-stack">
        <input type="hidden" name="invitationId" value={id} />
        <button type="submit">Tạo link sửa cho cặp đôi</button>
      </form>
      {query.coupleLink ? (
        <p className="form-ok" data-testid="couple-link-output">
          Link gửi cặp đôi: <Link href={query.coupleLink}>{query.coupleLink}</Link>
        </p>
      ) : null}

      {invitation.status !== "published" ? (
        <form action={publishInvitationAction} className="publish-row">
          <input type="hidden" name="invitationId" value={id} />
          <button type="submit">Xuất bản thiệp</button>
        </form>
      ) : null}
      </div>

      <aside className="hidden lg:block sticky top-20 rounded-xl border border-wed-line bg-white p-3 space-y-2 shadow-xs">
        <div className="flex items-center justify-between text-xs text-wed-muted px-1">
          <span className="font-semibold text-wed-ink">Xem trước di động</span>
          <Link href={`/thiep/${invitation.slug.toString()}`} target="_blank" className="text-wed-accent no-underline">
            Mở toàn màn hình ↗
          </Link>
        </div>
        <iframe
          src={`/thiep/${invitation.slug.toString()}`}
          title="Xem trước thiệp cưới"
          className="w-full h-[680px] rounded-lg border border-wed-line bg-wed-paper"
        />
      </aside>
      </div>
    </section>
  );
}
