import type { InvitationSection } from "@wedding/core";
import type { ViewEvent, WishItem } from "./types";

const vnDateTime = (d: Date) =>
  new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "full",
    timeStyle: "short",
    timeZone: "Asia/Ho_Chi_Minh",
  }).format(d);

export function OrnamentDivider({ motif = "floral" }: { motif?: "floral" | "royal" | "minimal" }) {
  if (motif === "minimal") {
    return (
      <div style={{ display: "flex", justifyContent: "center", padding: "0.75rem 0" }} aria-hidden="true">
        <span style={{ width: 48, height: 1, background: "currentColor", opacity: 0.35 }} />
      </div>
    );
  }
  if (motif === "royal") {
    return (
      <div style={{ textAlign: "center", padding: "0.5rem 0", opacity: 0.65, letterSpacing: "0.35em" }} aria-hidden="true">
        ✦ ❖ ✦
      </div>
    );
  }
  return (
    <div style={{ display: "flex", justifyContent: "center", padding: "0.6rem 0", opacity: 0.55 }} aria-hidden="true">
      <svg width="96" height="18" viewBox="0 0 96 18" fill="none">
        <path d="M4 9H34M62 9H92" stroke="currentColor" strokeWidth="1" />
        <path d="M48 3C51 6 54 9 48 15C42 9 45 6 48 3Z" stroke="currentColor" strokeWidth="1.2" />
      </svg>
    </div>
  );
}

export function Hero({
  section,
  motif = "floral",
}: {
  section: Extract<InvitationSection, { kind: "hero" }>;
  motif?: "floral" | "royal" | "minimal";
}) {
  const hasRealCover = Boolean(section.coverImage);
  return (
    <section
      style={{
        position: "relative",
        minHeight: "62vh",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        textAlign: "center",
        padding: "5rem 1.5rem 4rem",
        overflow: "hidden",
        borderRadius: "0 0 24px 24px",
        backgroundImage: hasRealCover
          ? `linear-gradient(180deg, rgba(18, 12, 16, 0.38) 0%, rgba(18, 12, 16, 0.62) 100%), url("${section.coverImage}")`
          : undefined,
        backgroundSize: "cover",
        backgroundPosition: "center",
        color: hasRealCover ? "#ffffff" : "inherit",
      }}
    >
      <p
        style={{
          letterSpacing: "0.24em",
          textTransform: "uppercase",
          fontSize: "0.78rem",
          opacity: 0.9,
          marginBottom: "0.5rem",
        }}
      >
        {section.subtitle || "Trân trọng kính mời"}
      </p>
      <h1
        style={{
          fontSize: "clamp(2.1rem, 8vw, 3.6rem)",
          margin: "0.35rem 0 0.75rem",
          fontFamily: "inherit",
          lineHeight: 1.18,
          textShadow: hasRealCover ? "0 2px 14px rgba(0,0,0,0.35)" : undefined,
        }}
      >
        {section.title}
      </h1>
      <OrnamentDivider motif={motif} />
    </section>
  );
}

export function CoupleInfo({ section }: { section: Extract<InvitationSection, { kind: "couple-info" }> }) {
  return (
    <section style={{ textAlign: "center", padding: "3rem 1.5rem 2rem" }}>
      <p style={{ fontSize: "1.05rem", lineHeight: 1.85, maxWidth: 500, margin: "0 auto", opacity: 0.92 }}>
        {section.intro}
      </p>
    </section>
  );
}

export function EventsList({ heading, events }: { heading: string; events: ViewEvent[] }) {
  return (
    <section style={{ padding: "2.75rem 1.5rem", textAlign: "center" }}>
      <h2 style={{ fontSize: "1.3rem", marginBottom: "1.4rem" }}>{heading}</h2>
      <div style={{ display: "flex", flexDirection: "column", gap: "1rem", maxWidth: 440, margin: "0 auto" }}>
        {events.map((e, i) => (
          <div
            key={i}
            style={{
              border: "1px solid currentColor",
              borderRadius: 14,
              padding: "1.1rem 1.25rem",
              background: "rgba(255, 255, 255, 0.35)",
              opacity: 0.95,
            }}
          >
            <div style={{ fontWeight: 700, fontSize: "1.05rem", marginBottom: "0.25rem" }}>{e.label}</div>
            <div style={{ fontSize: "0.95rem" }}>{vnDateTime(e.datetime)}</div>
            <div style={{ fontSize: "0.92rem", opacity: 0.85, marginTop: "0.2rem" }}>{e.location}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function Story({ section }: { section: Extract<InvitationSection, { kind: "story" }> }) {
  return (
    <section style={{ padding: "2.75rem 1.5rem", maxWidth: 540, margin: "0 auto" }}>
      <h2 style={{ fontSize: "1.3rem", marginBottom: "1rem", textAlign: "center" }}>{section.heading}</h2>
      {section.paragraphs.map((p, i) => (
        <p key={i} style={{ marginBottom: "0.9rem", lineHeight: 1.85 }}>
          {p}
        </p>
      ))}
    </section>
  );
}

export function Gallery({ section }: { section: Extract<InvitationSection, { kind: "gallery" }> }) {
  return (
    <section style={{ padding: "2rem 1rem" }}>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))",
          gap: "0.65rem",
          maxWidth: 660,
          margin: "0 auto",
        }}
      >
        {section.images.map((src, i) => (
          <img
            key={i}
            src={src}
            alt={`Ảnh cưới ${i + 1}`}
            loading="lazy"
            style={{
              width: "100%",
              aspectRatio: "3/4",
              objectFit: "cover",
              borderRadius: 12,
              display: "block",
              boxShadow: "0 4px 14px rgba(0,0,0,0.08)",
            }}
          />
        ))}
      </div>
    </section>
  );
}

export function WishWall({ heading, wishes }: { heading: string; wishes: WishItem[] }) {
  return (
    <section style={{ padding: "2.75rem 1.5rem", textAlign: "center" }}>
      <h2 style={{ fontSize: "1.3rem", marginBottom: "1.25rem" }}>{heading}</h2>
      {wishes.length === 0 ? (
        <p style={{ opacity: 0.7, fontSize: "0.9rem" }}>Chưa có lời chúc nào.</p>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem", maxWidth: 440, margin: "0 auto" }}>
          {wishes.map((w, i) => (
            <div
              key={i}
              style={{
                borderRadius: 12,
                padding: "0.7rem 1rem",
                background: "rgba(127,127,127,0.09)",
                textAlign: "left",
              }}
            >
              <strong style={{ fontSize: "0.9rem" }}>{w.senderName}</strong>
              <div style={{ fontSize: "0.95rem", marginTop: "0.15rem" }}>{w.message}</div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
