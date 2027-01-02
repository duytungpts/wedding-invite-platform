"use client";

import { useEffect, useState, type FormEvent } from "react";
import { leadConsent, leadProblem } from "@wedding/core/client";
import type { CardMode, PreviousReply, ReplyProps } from "./types";

const CLOSED: Record<Exclude<CardMode, "guest">, string> = {
  preview: "Khách trả lời ở đây sau khi thiệp được xuất bản.",
  review: "Đây là bản xem thử nên chưa gửi được.",
  sample: "Đây là thiệp mẫu nên chưa gửi được.",
};

async function send(url: string, body: unknown): Promise<{ data: unknown; error: string | null }> {
  try {
    const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const data = (await res.json().catch(() => null)) as { error?: string } | null;
    return { data, error: res.ok ? null : (data?.error ?? "Chưa gửi được. Bạn thử lại sau ít phút.") };
  } catch {
    return { data: null, error: "Không có mạng. Bạn kiểm tra kết nối rồi gửi lại." };
  }
}

/** Không có `onClose` là biểu mẫu nằm thẳng trong thiệp: thiệp tự có tiêu đề, không có nút đóng. */
export function ReplyForm(props: ReplyProps & { onSent: (r: PreviousReply) => void; onClose?: () => void }) {
  const { mode, slug, guestName, guestKey, previous } = props;
  const off = mode !== "guest" ? CLOSED[mode] : props.open ? null : "Thiệp đã ngừng nhận câu trả lời.";
  const [attending, setAttending] = useState(previous?.attending ?? true);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState(
    off ?? (previous ? (previous.attending ? `Bạn đã nhận lời, ${previous.partySize} người.` : "Bạn đã báo không đến được.") : ""),
  );

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const senderName = guestName ?? String(data.get("name")).trim();
    if (!senderName) {
      setStatus("Nhập tên của bạn để gửi.");
      form.querySelector<HTMLInputElement>("[name=name]")?.focus();
      return;
    }
    const partySize = attending ? Number(data.get("size")) : 0;
    const wish = String(data.get("wish")).trim();
    setBusy(true);
    const sent = await send(`/api/invitations/${slug}/rsvp`, { senderName, attending, partySize, guestKey });
    if (sent.error) {
      setStatus(sent.error);
      setBusy(false);
      return;
    }
    const wishSent = wish ? await send(`/api/invitations/${slug}/wish`, { senderName, message: wish, guestKey }) : null;
    setBusy(false);
    props.onSent({ attending, partySize });
    if (wishSent?.error) {
      setStatus("Đã ghi câu trả lời, nhưng lời chúc chưa gửi được. Bạn bấm gửi lại.");
      return;
    }
    form.querySelector<HTMLTextAreaElement>("[name=wish]")!.value = "";
    setStatus(
      (attending ? `Đã gửi. Hẹn gặp ${partySize} người vào ngày cưới.` : "Đã gửi. Cảm ơn bạn đã báo.") +
        (wish ? " Lời chúc sẽ hiện sau khi được duyệt." : ""),
    );
  }

  return (
    <form noValidate onSubmit={submit}>
      {props.onClose ? <h2 id="hop-tieu-de">{guestName ? `${guestName} sẽ đến chứ?` : "Bạn sẽ đến chứ?"}</h2> : guestName && <p className="ai-den">{guestName} sẽ đến chứ?</p>}
      {!guestName && (
        <>
          <label htmlFor="ten-khach">Tên của bạn</label>
          <input id="ten-khach" name="name" autoComplete="name" maxLength={80} />
        </>
      )}
      <div className="ch">
        <label>
          <input type="radio" name="yn" checked={attending} onChange={() => setAttending(true)} /> Sẽ đến
        </label>
        <label>
          <input type="radio" name="yn" checked={!attending} onChange={() => setAttending(false)} /> Không đến được
        </label>
      </div>
      <div hidden={!attending}>
        <label htmlFor="so-nguoi">Số người đến, tính cả bạn</label>
        <select id="so-nguoi" name="size" defaultValue={previous?.partySize || 1}>
          {Array.from({ length: 10 }, (_, i) => (
            <option key={i}>{i + 1}</option>
          ))}
        </select>
      </div>
      <label htmlFor="loi-chuc">Lời chúc, không bắt buộc</label>
      <textarea id="loi-chuc" name="wish" rows={3} maxLength={500} />
      <button className="btn" disabled={busy || off !== null}>
        {busy ? "Đang gửi" : previous ? "Gửi lại câu trả lời" : "Gửi câu trả lời"}
      </button>
      <p className="msgx" role="status">
        {status}
      </p>
      {props.onClose && (
        <button type="button" className="btn o" onClick={props.onClose}>
          Đóng
        </button>
      )}
    </form>
  );
}

export function LeadForm({ mode, slug, guestName, studio, onClose }: Pick<ReplyProps, "mode" | "slug" | "guestName"> & { studio: string; onClose: () => void }) {
  const off = mode === "guest" ? null : CLOSED[mode];
  const [status, setStatus] = useState(off ?? "");
  const [locked, setLocked] = useState(off !== null);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const lead = { name: String(data.get("name")), phone: String(data.get("phone")), agreed: data.has("agreed") };
    const problem = leadProblem(lead);
    if (problem) {
      setStatus(problem.message);
      form.querySelector<HTMLInputElement>(`[name=${problem.field}]`)?.focus();
      return;
    }
    setLocked(true);
    setStatus("Đang gửi");
    const { error } = await send(`/api/invitations/${slug}/lead`, lead);
    setLocked(!error);
    setStatus(error ?? "Đã gửi. Studio sẽ gọi lại cho bạn.");
  }

  return (
    <form noValidate onSubmit={submit}>
      <h2 id="hop-tieu-de">Nhờ {studio} làm thiệp</h2>
      <label htmlFor="ten-hoi">Tên của bạn</label>
      <input id="ten-hoi" name="name" autoComplete="name" maxLength={80} defaultValue={guestName ?? ""} />
      <label htmlFor="so-hoi">Số điện thoại</label>
      <input id="so-hoi" name="phone" type="tel" autoComplete="tel" maxLength={20} />
      <label className="dy">
        <input type="checkbox" name="agreed" /> {leadConsent(studio)}
      </label>
      <button className="btn" disabled={locked}>
        Gửi cho studio
      </button>
      <p className="msgx" role="status">
        {status}
      </p>
      <button type="button" className="btn o" onClick={onClose}>
        Đóng
      </button>
    </form>
  );
}

interface Gift {
  bank: string;
  number: string;
  holder: string;
  qrUrl: string | null;
}

/** Số tài khoản chỉ được lấy về khi khách bấm nút, không nằm sẵn trong trang. */
export function GiftPanel({ mode, slug, onClose }: { mode: CardMode; slug: string; onClose: () => void }) {
  const [gifts, setGifts] = useState<Gift[]>([]);
  const [status, setStatus] = useState(mode === "guest" ? "Đang mở" : "Khách bấm vào đây sẽ thấy số tài khoản đã nhập.");

  useEffect(() => {
    if (mode !== "guest") return;
    let alive = true;
    void send(`/api/invitations/${slug}/gift`, {}).then((r) => {
      if (!alive) return;
      setGifts((r.data as { gifts?: Gift[] } | null)?.gifts ?? []);
      setStatus(r.error ?? "");
    });
    return () => {
      alive = false;
    };
  }, [mode, slug]);

  async function copy(number: string) {
    try {
      await navigator.clipboard.writeText(number);
      setStatus("Đã chép số tài khoản.");
    } catch {
      setStatus("Chưa chép được. Bạn nhấn giữ vào số tài khoản để chép.");
    }
  }

  return (
    <div>
      <h2 id="hop-tieu-de">Mừng cưới</h2>
      {gifts.map((g) => (
        <div className="gift" key={g.bank + g.number}>
          <p>{g.bank}</p>
          <p className="num">{g.number}</p>
          <p>{g.holder}</p>
          {g.qrUrl && <img className="qr" src={g.qrUrl} alt={`Mã QR chuyển khoản cho ${g.holder}`} />}
          <button type="button" className="btn" onClick={() => void copy(g.number)}>
            Chép số tài khoản
          </button>
        </div>
      ))}
      <p className="msgx" role="status">
        {status}
      </p>
      <button type="button" className="btn o" onClick={onClose}>
        Đóng
      </button>
    </div>
  );
}
