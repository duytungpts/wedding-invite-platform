"use client";

import { useActionState, useState } from "react";
import { submitContact } from "@web/app/(site)/lien-he/actions";

export function ContactForm({ template, consent }: { template: { id: string; name: string } | null; consent: string }) {
  const [state, submit, busy] = useActionState(submitContact, { sent: false, error: null });
  // Giữ chữ đã gõ khi gửi lỗi, vì React xóa biểu mẫu sau mỗi lần gửi
  const [agreed, setAgreed] = useState(false);
  const [text, setText] = useState({ name: "", phone: "", message: "" });
  const bind = (key: keyof typeof text) => ({ id: `lead-${key}`, name: key, value: text[key], onChange: (e: { target: { value: string } }) => setText({ ...text, [key]: e.target.value }) });

  if (state.sent) {
    return (
      <div className="empty" role="status">
        <h2>Đã gửi cho studio</h2>
        <p>Studio sẽ gọi lại cho bạn theo số vừa để lại.</p>
      </div>
    );
  }
  return (
    <form action={submit}>
      {template && (
        <div className="picked">
          <input type="hidden" name="template" value={template.id} />
          <img src={`/templates/${template.id}.jpg`} alt="" />
          <p>
            Mẫu đã chọn
            <br />
            <b>{template.name}</b>
            <br />
            <a className="link" href="/mau-thiep">
              Đổi mẫu
            </a>
          </p>
        </div>
      )}
      <div className="f">
        <label htmlFor="lead-name">Tên của bạn</label>
        <input {...bind("name")} required maxLength={80} autoComplete="name" />
      </div>
      <div className="f">
        <label htmlFor="lead-phone">Số điện thoại</label>
        <input {...bind("phone")} type="tel" inputMode="tel" required maxLength={20} autoComplete="tel" />
      </div>
      <div className="f">
        <label htmlFor="lead-message">Lời nhắn, không bắt buộc</label>
        <textarea {...bind("message")} maxLength={1000} placeholder="Ví dụ: cưới tháng 3, cần thiệp trước Tết" />
      </div>
      <label className="agree">
        <input type="checkbox" name="agreed" required checked={agreed} onChange={(e) => setAgreed(e.target.checked)} /> {consent}
      </label>
      {state.error && (
        <p className="err" role="alert">
          {state.error}
        </p>
      )}
      <button className="btn" disabled={busy}>
        Gửi cho studio
      </button>
    </form>
  );
}
