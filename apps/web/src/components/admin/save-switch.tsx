"use client";

import { useState } from "react";
import { callApi } from "./api";
import { useToast } from "./toast";

/** Ô bật tắt lưu ngay khi bấm. Lưu lỗi thì trở lại như cũ. */
export function SaveSwitch({ url, field, on, label, saidOn, saidOff }: { url: string; field: string; on: boolean; label: string; saidOn: string; saidOff: string }) {
  const [checked, setChecked] = useState(on);
  const [busy, setBusy] = useState(false);
  const [toastView, toast] = useToast();

  async function change(next: boolean) {
    setChecked(next);
    setBusy(true);
    const r = await callApi(url, { method: "PUT", json: { [field]: next } });
    setBusy(false);
    if (!r.ok) setChecked(!next);
    toast(r.ok ? (next ? saidOn : saidOff) : r.error);
  }
  return (
    <>
      <label className="check">
        <input type="checkbox" checked={checked} disabled={busy} onChange={(e) => void change(e.target.checked)} />
        {label}
      </label>
      {toastView}
    </>
  );
}
