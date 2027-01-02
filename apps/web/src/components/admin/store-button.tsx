"use client";

import { useState } from "react";
import { callApi, copyText } from "./api";
import { useToast } from "./toast";

/** Nút mua, dùng lượt tặng hoặc hủy. Xong thì chuyển sang trang tiếp theo để thấy trạng thái mới. */
export function StoreButton({ templateId, action, label, name, next, confirm: question, className }: { templateId: string; action: "buy" | "gift" | "cancel"; label: string; name: string; next: string; confirm?: string; className: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function run() {
    if (question && !window.confirm(question)) return;
    setBusy(true);
    setError("");
    const r = await callApi(`/api/admin/store/${templateId}`, { method: "POST", json: { action } });
    if (r.ok) {
      location.href = next;
      return;
    }
    setError(r.error);
    setBusy(false);
  }
  return (
    <>
      <button className={className} disabled={busy} onClick={() => void run()} aria-label={`${label}: ${name}`}>
        {label}
      </button>
      {error && (
        <p className="err" role="alert">
          {error}
        </p>
      )}
    </>
  );
}

export function CopyButton({ text, label, said }: { text: string; label: string; said: string }) {
  const [toastView, toast] = useToast();
  return (
    <>
      <button className="btn" onClick={() => void copyText(text).then(() => toast(said))}>
        {label}
      </button>
      {toastView}
    </>
  );
}
