"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { callApi, copyText } from "./api";
import { useToast } from "./toast";

interface GuestRow {
  name: string;
  key: string;
  opened: boolean;
}

export function GuestList({ id, slug, guests, justPublished }: { id: string; slug: string; guests: GuestRow[]; justPublished: boolean }) {
  const router = useRouter();
  const [names, setNames] = useState("");
  const [busy, setBusy] = useState(false);
  const [toastView, toast] = useToast();
  const link = (g?: GuestRow) => `${location.origin}/thiep/${slug}${g ? `?k=${g.key}` : ""}`;

  async function add() {
    if (!names.trim()) return toast("Nhập ít nhất một tên.");
    setBusy(true);
    const r = await callApi<{ added: number; duplicates: number }>(`/api/admin/invitations/${id}/guests`, { method: "POST", json: { names } });
    setBusy(false);
    if (!r.ok) return toast(r.error);
    setNames("");
    router.refresh();
    toast(`Đã thêm ${r.data.added} khách.${r.data.duplicates ? ` Bỏ qua ${r.data.duplicates} tên trùng.` : ""}`);
  }

  async function copy(text: string, done: string) {
    await copyText(text);
    toast(done);
  }

  return (
    <div style={{ maxWidth: 860 }}>
      {justPublished && (
        <p className="ok" role="status">
          Đã xuất bản. Chép link dưới đây rồi gửi cho khách.
        </p>
      )}
      <section className="chung">
        <h2>Link chung cho mọi người</h2>
        <p className="muted small">Gửi vào nhóm Zalo, Messenger hoặc đăng Facebook. Ai có link đều xem và trả lời được.</p>
        <p className="url">/thiep/{slug}</p>
        <div className="row">
          <button type="button" className="btn" onClick={() => void copy(link(), "Đã chép link chung.")}>
            Chép link chung
          </button>
          <a className="link" href={`/thiep/${slug}`} target="_blank" rel="noopener">
            Mở thử
          </a>
        </div>
      </section>
      <section className="sec">
        <h2>Mời đích danh, không bắt buộc</h2>
        <p className="muted small">Mỗi người có một link riêng, thiệp hiện đúng tên và bạn biết ai chưa trả lời. Dán danh sách từ Zalo hoặc Excel, mỗi dòng một tên.</p>
        <label htmlFor="ten-khach">Tên khách</label>
        <textarea id="ten-khach" placeholder={"Mai Anh\nBác Hùng\nCô Lan"} value={names} onChange={(e) => setNames(e.target.value)} />
        <button type="button" className="btn ghost" style={{ marginTop: 12 }} disabled={busy} onClick={() => void add()}>
          Thêm khách
        </button>
      </section>
      <section className="sec">
        <div className="top" style={{ marginBottom: 8 }}>
          <h2>Khách mời ({guests.length})</h2>
          {guests.length > 0 && (
            <button type="button" className="btn ghost" onClick={() => void copy(guests.map((g) => `${g.name}: ${link(g)}`).join("\n"), `Đã chép ${guests.length} link kèm tên.`)}>
              Chép tất cả link
            </button>
          )}
        </div>
        {guests.length === 0 ? (
          <p className="muted">Chưa có khách nào. Dán danh sách tên ở trên để tạo link.</p>
        ) : (
          <table>
            <tbody>
              {guests.map((g) => (
                <tr key={g.key} data-guest-key={g.key}>
                  <td>
                    <b style={{ fontWeight: 500 }}>{g.name}</b>
                    <br />
                    <span className="muted small">{g.opened ? "Đã mở thiệp" : "Chưa mở"}</span>
                  </td>
                  <td>
                    <button type="button" className="btn ghost" onClick={() => void copy(link(g), `Đã chép link của ${g.name}.`)}>
                      Chép link
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
      {toastView}
    </div>
  );
}
