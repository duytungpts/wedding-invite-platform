import type { InvitationSection } from "@wedding/core";
import type { ViewEvent, WishItem } from "./types";

const vnDateTime = (d: Date) =>
  new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "full",
    timeStyle: "short",
    timeZone: "Asia/Ho_Chi_Minh",
  }).format(d);

export function Hero({ section }: { section: Extract<InvitationSection, { kind: "hero" }> }) {
  return (
    <div style={{ textAlign: "center", padding: "18vh 1.5rem 12vh" }}>
      <p style={{ letterSpacing: "0.2em", textTransform: "uppercase", fontSize: "0.8rem", opacity: 0.75 }}>
        {section.subtitle}
      </p>
      <h1 style={{ fontSize: "clamp(2rem, 8vw, 3.5rem)", margin: "0.6rem 0", fontFamily: "inherit" }}>
        {section.title}
      </h1>
    </div>
  );
}

export function CoupleInfo({ section }: { section: Extract<InvitationSection, { kind: "couple-info" }> }) {
  return (
    <div style={{ textAlign: "center", padding: "3rem 1.5rem" }}>
      <p style={{ fontSize: "1.05rem", lineHeight: 1.8, maxWidth: 480, margin: "0 auto" }}>{section.intro}</p>
    </div>
  );
}

export function EventsList({ heading, events }: { heading: string; events: ViewEvent[] }) {
  return (
    <div style={{ padding: "3rem 1.5rem", textAlign: "center" }}>
      <h2 style={{ fontSize: "1.3rem", marginBottom: "1.5rem" }}>{heading}</h2>
      <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem", maxWidth: 420, margin: "0 auto" }}>
        {events.map((e, i) => (
          <div key={i} style={{ border: "1px solid currentColor", borderRadius: 12, padding: "1rem 1.25rem", opacity: 0.92 }}>
            <div style={{ fontWeight: 700 }}>{e.label}</div>
            <div style={{ fontSize: "0.95rem" }}>{vnDateTime(e.datetime)}</div>
            <div style={{ fontSize: "0.95rem" }}>{e.location}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function Story({ section }: { section: Extract<InvitationSection, { kind: "story" }> }) {
  return (
    <div style={{ padding: "3rem 1.5rem", maxWidth: 520, margin: "0 auto" }}>
      <h2 style={{ fontSize: "1.3rem", marginBottom: "1rem", textAlign: "center" }}>{section.heading}</h2>
      {section.paragraphs.map((p, i) => (
        <p key={i} style={{ marginBottom: "0.9rem", lineHeight: 1.8 }}>
          {p}
        </p>
      ))}
    </div>
  );
}

export function Gallery({ section }: { section: Extract<InvitationSection, { kind: "gallery" }> }) {
  return (
    <div style={{ padding: "2rem 1rem" }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))", gap: "0.6rem", maxWidth: 640, margin: "0 auto" }}>
        {section.images.map((src, i) => (
          <img
            key={i}
            src={src}
            alt={`Ảnh cưới ${i + 1}`}
            style={{ width: "100%", aspectRatio: "3/4", objectFit: "cover", borderRadius: 10, display: "block" }}
          />
        ))}
      </div>
    </div>
  );
}

export function WishWall({ heading, wishes }: { heading: string; wishes: WishItem[] }) {
  return (
    <div style={{ padding: "3rem 1.5rem", textAlign: "center" }}>
      <h2 style={{ fontSize: "1.3rem", marginBottom: "1.25rem" }}>{heading}</h2>
      {wishes.length === 0 ? (
        <p style={{ opacity: 0.7, fontSize: "0.9rem" }}>Chưa có lời chúc nào.</p>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem", maxWidth: 420, margin: "0 auto" }}>
          {wishes.map((w, i) => (
            <div key={i} style={{ borderRadius: 12, padding: "0.6rem 1rem", background: "rgba(127,127,127,0.08)", textAlign: "left" }}>
              <strong style={{ fontSize: "0.9rem" }}>{w.senderName}</strong>
              <div style={{ fontSize: "0.95rem" }}>{w.message}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
