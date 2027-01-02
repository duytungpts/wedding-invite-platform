"use client";

import { useState, type FormEvent } from "react";
import type { TemplateChoice } from "@web/lib/templates";
import { callApi } from "./api";
import { TemplatePicker } from "./template-picker";

const FIELDS = [
  ["brideName", "Tên cô dâu", "Nhập tên cô dâu."],
  ["groomName", "Tên chú rể", "Nhập tên chú rể."],
  ["weddingDate", "Ngày cưới", "Chọn ngày cưới."],
] as const;

export function NewInvitationForm({ templates, picked }: { templates: TemplateChoice[]; picked?: string }) {
  const [templateId, setTemplateId] = useState(picked ?? templates[0]!.id);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(FIELDS.map(([name]) => [name, String(new FormData(form).get(name)).trim()]));
    const missing = FIELDS.filter(([name]) => !data[name]);
    setErrors(Object.fromEntries(missing.map(([name, , message]) => [name, message])));
    if (missing.length) {
      form.querySelector<HTMLInputElement>(`[name=${missing[0]![0]}]`)?.focus();
      return;
    }
    setBusy(true);
    const r = await callApi<{ invitationId: string }>("/api/admin/invitations", { method: "POST", json: { ...data, templateId } });
    if (r.ok) {
      location.href = `/admin/invitations/${r.data.invitationId}`;
      return;
    }
    setErrors({ form: r.error });
    setBusy(false);
  }

  const field = ([name, label]: (typeof FIELDS)[number], type = "text") => (
    <div className="f">
      <label htmlFor={name}>{label}</label>
      <input id={name} name={name} type={type} maxLength={80} autoComplete="off" aria-invalid={!!errors[name]} aria-describedby={errors[name] && `${name}-loi`} />
      {errors[name] && (
        <p className="err" id={`${name}-loi`}>
          {errors[name]}
        </p>
      )}
    </div>
  );

  return (
    <form noValidate onSubmit={submit}>
      <div className="two">
        {field(FIELDS[0])}
        {field(FIELDS[1])}
      </div>
      <div style={{ maxWidth: 260 }}>{field(FIELDS[2], "date")}</div>
      <p className="hint" style={{ marginBottom: 24 }}>
        Đường dẫn thiệp gồm tên hai bạn và bốn ký tự ngẫu nhiên, để người lạ khó đoán ra.
      </p>
      <TemplatePicker templates={templates} value={templateId} onChange={setTemplateId} />
      <p className="hint" style={{ margin: "-14px 0 24px" }}>
        Đổi mẫu lúc nào cũng được, nội dung và ảnh giữ nguyên.
      </p>
      {errors.form && (
        <p className="err" role="alert">
          {errors.form}
        </p>
      )}
      <button className="btn" disabled={busy}>
        Tạo bản nháp
      </button>
    </form>
  );
}
