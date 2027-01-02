"use client";

import { useRef } from "react";
import { MAX_GIFTS, type InvitationContent } from "@wedding/core/client";
import type { EditorPhoto } from "@web/lib/editor-photo";
import { callApi } from "../api";
import { Check, Field, Section, type Errors } from "./fields";

type Gift = InvitationContent["gift"][number];
const BLANK: Gift = { bank: "", number: "", holder: "" };

export function GiftsSection({
  id,
  gifts,
  assets,
  errors,
  onChange,
  onUploaded,
  toast,
}: {
  id: string;
  gifts: Gift[];
  assets: ReadonlyMap<string, EditorPhoto>;
  errors: Errors;
  onChange: (change: (gifts: Gift[]) => Gift[], field?: string) => void;
  onUploaded: (photo: EditorPhoto) => void;
  toast: (text: string) => void;
}) {
  const last = useRef<Gift[]>(gifts.length ? gifts : [BLANK]); // tắt rồi bật lại thì không phải nhập lại
  const patch = (n: number, change: Partial<Gift>, field?: string) => onChange((all) => all.map((g, i) => (i === n ? { ...g, ...change } : g)), field);

  async function uploadQr(n: number, file: File | undefined) {
    if (!file) return;
    const body = new FormData();
    body.append("file", file);
    const r = await callApi<{ photo: EditorPhoto }>(`/api/admin/invitations/${id}/media`, { method: "POST", body });
    if (!r.ok) return toast(r.error);
    onUploaded(r.data.photo);
    patch(n, { qrAssetId: r.data.photo.id });
  }

  return (
    <Section id="muc-mung" title="Mừng cưới" note="Khách bấm nút mới thấy số tài khoản.">
      <Check
        checked={gifts.length > 0}
        onChange={(on) => {
          if (!on) last.current = gifts;
          onChange(() => (on ? last.current : []));
        }}
      >
        Cho phép gửi mừng cưới
      </Check>
      {gifts.map((g, n) => {
        const qr = g.qrAssetId && assets.get(g.qrAssetId);
        return (
          <div key={n} className={gifts.length > 1 ? "evx" : undefined} style={{ marginTop: 14 }}>
            <div className="two">
              <Field id={`gift.${n}.bank`} label="Ngân hàng" value={g.bank} maxLength={80} errors={errors} onChange={(v) => patch(n, { bank: v }, "bank")} />
              <Field id={`gift.${n}.number`} label="Số tài khoản" value={g.number} maxLength={40} inputMode="numeric" errors={errors} onChange={(v) => patch(n, { number: v }, "number")} />
            </div>
            <Field id={`gift.${n}.holder`} label="Tên chủ tài khoản" value={g.holder} maxLength={80} errors={errors} onChange={(v) => patch(n, { holder: v }, "holder")} />
            {qr && <img className="qr" src={qr.url} alt="Mã QR đã tải lên" />}
            <div className="row">
              <label className="btn ghost" style={{ marginBottom: 0 }}>
                {qr ? "Đổi ảnh mã QR" : "Thêm ảnh mã QR"}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  style={{ position: "absolute", opacity: 0, width: 1, minHeight: 1, height: 1, padding: 0 }}
                  onChange={(e) => {
                    void uploadQr(n, e.target.files?.[0]);
                    e.target.value = "";
                  }}
                />
              </label>
              {gifts.length > 1 && (
                <button type="button" className="link" onClick={() => onChange((all) => all.filter((_, i) => i !== n))}>
                  Bỏ tài khoản này
                </button>
              )}
            </div>
          </div>
        );
      })}
      {gifts.length > 0 && gifts.length < MAX_GIFTS && (
        <button type="button" className="btn ghost" style={{ marginTop: 14 }} onClick={() => onChange((all) => [...all, BLANK])}>
          Thêm một tài khoản
        </button>
      )}
    </Section>
  );
}
