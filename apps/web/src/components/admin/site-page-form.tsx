"use client";

import { useRef, useState, type FormEvent } from "react";
import { MAX_SECTIONS, type SitePageContent, type SitePageKey } from "@wedding/core/client";
import { IPhone } from "../iphone";
import { callApi } from "./api";
import { useToast } from "./toast";

export function SitePageForm({ pageKey, initial, path }: { pageKey: SitePageKey; initial: SitePageContent; path: string }) {
  const pricing = pageKey === "pricing";
  const nextId = useRef(initial.sections.length);
  const [sections, setSections] = useState(initial.sections.map((s, id) => ({ ...s, id })));
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [saves, setSaves] = useState(0);
  const frame = useRef<HTMLIFrameElement>(null);
  const [toastView, toast] = useToast();

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const heroTitle = String(form.get("title")).trim();
    setError(heroTitle ? null : "Nhập tiêu đề trang.");
    if (!heroTitle) return;
    setBusy(true);
    const r = await callApi(`/api/admin/site/${pageKey}`, {
      method: "PUT",
      json: { heroTitle, heroSubtitle: form.get("intro"), sections: sections.map(({ heading, body }) => ({ heading, body })) },
    });
    setBusy(false);
    if (r.ok) setSaves(saves + 1);
    toast(r.ok ? "Đã lưu. Website hiện nội dung mới." : r.error);
  }
  const edit = (id: number, patch: Partial<{ heading: string; body: string }>) => setSections(sections.map((s) => (s.id === id ? { ...s, ...patch } : s)));

  return (
    <div className="work">
      <form noValidate onSubmit={submit}>
        <div className="f">
          <label htmlFor="title">Tiêu đề</label>
          <input id="title" name="title" defaultValue={initial.heroTitle} maxLength={160} aria-invalid={!!error} />
          {error && <p className="err">{error}</p>}
        </div>
        <div className="f">
          <label htmlFor="intro">Giới thiệu</label>
          <textarea id="intro" name="intro" defaultValue={initial.heroSubtitle} maxLength={400} />
        </div>
        <h2>{pricing ? "Các gói" : "Các mục nội dung"}</h2>
        <p className="muted small" style={{ marginBottom: 16 }}>
          Tối đa bốn mục. Bỏ trống cả tên và nội dung thì mục đó không hiện.
          {pricing && " Ở ô giá và mô tả, dòng đầu là giá và hiện đậm, các dòng sau là mô tả."}
        </p>
        {sections.map((s) => (
          <div key={s.id} className="evx">
            <div className="f">
              <label htmlFor={`h${s.id}`}>{pricing ? "Tên gói" : "Tên mục"}</label>
              <input id={`h${s.id}`} value={s.heading} maxLength={120} onChange={(e) => edit(s.id, { heading: e.target.value })} />
            </div>
            <div className="f">
              <label htmlFor={`t${s.id}`}>{pricing ? "Giá và mô tả" : "Nội dung"}</label>
              <textarea id={`t${s.id}`} value={s.body} maxLength={1000} onChange={(e) => edit(s.id, { body: e.target.value })} />
            </div>
            <button type="button" className="link" onClick={() => setSections(sections.filter((x) => x.id !== s.id))}>
              Bỏ mục này
            </button>
          </div>
        ))}
        {sections.length < MAX_SECTIONS && (
          <p style={{ marginBottom: 26 }}>
            <button type="button" className="btn ghost" onClick={() => setSections([...sections, { id: nextId.current++, heading: "", body: "" }])}>
              Thêm một mục
            </button>
          </p>
        )}
        <div className="bar">
          <p className="muted small">Bấm Lưu trang để website hiện nội dung mới.</p>
          <button className="btn" disabled={busy}>
            Lưu trang
          </button>
        </div>
        {toastView}
      </form>
      <div className="phone">
        <IPhone key={saves} src={path} title="Website trên điện thoại" frame={frame} />
        <p className="muted small">Khung này hiện nội dung đã lưu.</p>
      </div>
    </div>
  );
}
