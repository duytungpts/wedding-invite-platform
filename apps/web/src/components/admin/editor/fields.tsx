"use client";

import type { InputHTMLAttributes, ReactNode } from "react";

export type Errors = Record<string, string>;

/** Ô nhập có nhãn. `id` trùng tên trường trong danh sách lỗi xuất bản. */
export function Field({
  id,
  label,
  value,
  onChange,
  errors,
  ...rest
}: { id: string; label: string; value: string; onChange: (v: string) => void; errors: Errors } & Omit<InputHTMLAttributes<HTMLInputElement>, "id" | "value" | "onChange">) {
  const error = errors[id];
  return (
    <div className="f">
      <label htmlFor={id}>{label}</label>
      <input id={id} value={value} onChange={(e) => onChange(e.target.value)} autoComplete="off" aria-invalid={!!error} aria-describedby={error && `${id}-loi`} {...rest} />
      {error && (
        <p className="err" id={`${id}-loi`}>
          {error} để xuất bản.
        </p>
      )}
    </div>
  );
}

export function Check({ checked, onChange, children }: { checked: boolean; onChange: (v: boolean) => void; children: ReactNode }) {
  return (
    <label className="check">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      {children}
    </label>
  );
}

export function Section({ id, title, note, children }: { id?: string; title: string; note?: string; children: ReactNode }) {
  return (
    <section className="sec" id={id}>
      <h2>{title}</h2>
      {note && <p className="muted small">{note}</p>}
      {children}
    </section>
  );
}
