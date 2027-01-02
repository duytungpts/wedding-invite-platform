"use client";

import { useState } from "react";

// Form RSVP + lời chúc phía khách mời. POST tới API route, hiện thông báo tiếng Việt.
export function RsvpForm({ heading, slug, guestToken, partySizeLabel }: {
  heading: string;
  slug: string;
  guestToken: string | null;
  partySizeLabel?: string;
}) {
  const [rsvpState, setRsvpState] = useState<string | null>(null);
  const [wishState, setWishState] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function post(endpoint: string, body: Record<string, unknown>, onDone: (msg: string) => void) {
    setBusy(true);
    try {
      const res = await fetch(`/api/invitations/${slug}/${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (res.ok) {
        onDone("Đã gửi, cảm ơn bạn!");
      } else if (res.status === 429) {
        onDone("Bạn gửi quá nhanh, đợi một lát rồi thử lại nhé.");
      } else if (res.status === 403) {
        onDone("Thiệp đã hết thời gian nhận phản hồi.");
      } else {
        onDone("Có lỗi xảy ra, thử lại sau.");
      }
    } catch {
      onDone("Lỗi mạng, thử lại sau.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div style={{ padding: "3rem 1.5rem", textAlign: "center" }}>
      <h2 style={{ fontSize: "1.3rem", marginBottom: "1.25rem" }}>{heading}</h2>
      <form
        style={{ display: "flex", flexDirection: "column", gap: "0.7rem", maxWidth: 360, margin: "0 auto" }}
        onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          void post(
            "rsvp",
            {
              senderName: String(data.get("senderName") ?? ""),
              attending: data.get("attending") === "yes",
              partySize: Number(data.get("partySize") ?? 0),
              guestToken,
            },
            setRsvpState,
          );
        }}
      >
        <input name="senderName" aria-label="Tên người xác nhận" placeholder="Tên của bạn" required style={inputStyle} />
        <select name="attending" aria-label="Bạn sẽ tham dự chứ?" defaultValue="yes" style={inputStyle}>
          <option value="yes">Sẽ đến</option>
          <option value="no">Không thể đến</option>
        </select>
        <label style={{ display: partySizeLabel ? "flex" : "contents", alignItems: "center", justifyContent: "space-between", gap: "0.5rem" }}>
          {partySizeLabel}
          <input name="partySize" aria-label={partySizeLabel ?? "Số người tham dự"} type="number" min={0} max={10} defaultValue={1} style={inputStyle} />
        </label>
        <button type="submit" disabled={busy} style={buttonStyle}>
          Xác nhận tham dự
        </button>
        {rsvpState ? <p style={{ fontSize: "0.9rem" }}>{rsvpState}</p> : null}
      </form>

      <form
        style={{ display: "flex", flexDirection: "column", gap: "0.7rem", maxWidth: 360, margin: "1.5rem auto 0" }}
        onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          void post(
            "wish",
            {
              senderName: String(data.get("wSenderName") ?? ""),
              message: String(data.get("message") ?? ""),
              guestToken,
            },
            setWishState,
          );
        }}
      >
        <input name="wSenderName" aria-label="Tên người gửi lời chúc" placeholder="Tên của bạn" required style={inputStyle} />
        <textarea name="message" aria-label="Lời chúc" placeholder="Lời chúc gửi hai bạn…" required rows={3} style={inputStyle} />
        <button type="submit" disabled={busy} style={buttonStyle}>
          Gửi lời chúc
        </button>
        {wishState ? <p style={{ fontSize: "0.9rem" }}>{wishState}</p> : null}
      </form>
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  font: "inherit",
  padding: "0.55rem 0.7rem",
  borderRadius: 8,
  border: "1px solid rgba(127,127,127,0.35)",
  background: "rgba(255,255,255,0.85)",
};

const buttonStyle: React.CSSProperties = {
  font: "inherit",
  padding: "0.6rem 1.2rem",
  borderRadius: 8,
  border: "none",
  background: "var(--wed-primary)",
  color: "var(--wed-on-primary, #fff)",
  cursor: "pointer",
};
