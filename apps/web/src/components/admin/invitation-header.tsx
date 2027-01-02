import { describeDay, toDateTimeInputValue, type Invitation } from "@wedding/core";
import { getContainer } from "@web/composition";
import { daysText } from "@web/lib/board";

const TABS = [
  ["content", "Nội dung", ""],
  ["guests", "Khách và link mời", "/khach"],
  ["replies", "Phản hồi", "/phan-hoi"],
] as const;

export function InvitationHeader({ invitation, tab }: { invitation: Invitation; tab: (typeof TABS)[number][0] }) {
  const { bride, groom, weddingDate } = invitation.draft.couple;
  const today = toDateTimeInputValue(getContainer().clock.now()).slice(0, 10);
  return (
    <>
      <a className="link" href="/admin">
        Về danh sách
      </a>
      <div className="top" style={{ marginBottom: 14 }}>
        <div>
          <h1>
            {bride.name || "Cô dâu"} và {groom.name || "Chú rể"}
          </h1>
          {weddingDate && (
            <p className="muted">
              {describeDay(weddingDate).weekday}, {weddingDate.split("-").reverse().join("/")}. {daysText(weddingDate, today)}
            </p>
          )}
        </div>
        <span className={invitation.published ? "tag live" : "tag"}>{invitation.published ? "Đã xuất bản" : "Nháp"}</span>
      </div>
      {/* Thẻ a để tải lại trang: màn hình soạn luôn mở với bản nháp mới nhất */}
      <nav className="tabs" aria-label="Phần của thiệp">
        {TABS.map(([key, label, path]) => (
          <a key={key} href={`/admin/invitations/${invitation.id}${path}`} aria-current={key === tab ? "page" : undefined}>
            {label}
          </a>
        ))}
      </nav>
    </>
  );
}
