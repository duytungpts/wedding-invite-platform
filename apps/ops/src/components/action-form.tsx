"use client";

import { startTransition, useActionState, type FormEvent, type ReactNode } from "react";
import type { ActionState } from "@ops/app/actions";

/** Biểu mẫu gọi máy chủ. Mất kết nối thì báo và cho bấm thử lại, chữ đã nhập giữ nguyên. */
export function ActionForm({
  action,
  children,
  confirm: question,
  className,
}: {
  action: (state: ActionState, form: FormData) => Promise<ActionState>;
  children: ReactNode;
  confirm?: string;
  className?: string;
}) {
  const [state, submit, busy] = useActionState(action, {});

  // Tự gửi thay cho action= vì React xóa hết ô nhập sau khi gửi, kể cả khi lỗi
  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (question && !window.confirm(question)) return;
    const form = new FormData(e.currentTarget);
    startTransition(() => submit(form));
  }

  return (
    <form onSubmit={onSubmit} noValidate className={className} aria-busy={busy}>
      <fieldset disabled={busy} style={{ border: 0, padding: 0, margin: 0, minWidth: 0 }}>
        {children}
        {state.checks && (
          <ul className="checks">
            {state.checks.map((c) => (
              <li key={c.label}>
                <span className={`tag ${c.ok ? "ok" : "x"}`}>{c.ok ? "Đạt" : "Chưa đạt"}</span>
                <span>
                  {c.label}
                  {!c.ok && <span className="muted small">. {c.hint}</span>}
                </span>
              </li>
            ))}
          </ul>
        )}
        {state.error && (
          <div className="bad-note" role="alert">
            {state.error}
            {state.retry && <button className="btn o">Thử lại</button>}
          </div>
        )}
      </fieldset>
      {state.done && !busy && (
        <p className="ok-note" role="status">
          {state.done}
        </p>
      )}
    </form>
  );
}
