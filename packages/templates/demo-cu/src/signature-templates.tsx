import type { CSSProperties, ReactNode } from "react";
import { getMusicTrack, type InvitationSection } from "@wedding/core";
import type { InvitationViewProps } from "./types";
import { CoupleInfo, EventsList, Gallery, Story, WishWall } from "./sections";
import { RsvpForm } from "./rsvp-form";
import { CountdownSection, FadeIn, PetalFall, SlideUp } from "./motion";
import { MusicPlayer } from "./music-player";
import { GiftQrSection } from "./gift-qr";

function Banner({ show }: { show: boolean }) {
  if (!show) return null;
  return (
    <div
      style={{
        background: "#b3402e",
        color: "#fff",
        textAlign: "center",
        padding: "0.5rem 1rem",
        fontSize: "0.85rem",
      }}
    >
      Gia hạn dịch vụ để tiếp tục quản lý thiệp.
    </div>
  );
}

function renderBodySections(props: InvitationViewProps, skipHero = true) {
  const { config } = props;
  const firstEventDate = props.events[0]?.datetime ?? null;

  return config.sections.map((section, i) => {
    if (skipHero && section.kind === "hero") return null;
    switch (section.kind) {
      case "couple-info":
        return (
          <SlideUp key={i} delay={0.04}>
            <CoupleInfo section={section} />
          </SlideUp>
        );
      case "countdown":
        return firstEventDate ? (
          <SlideUp key={i} delay={0.05}>
            <CountdownSection heading={section.heading} target={firstEventDate} />
          </SlideUp>
        ) : null;
      case "events":
        return props.events.length > 0 ? (
          <SlideUp key={i} delay={0.05}>
            <EventsList heading={section.heading} events={props.events} />
          </SlideUp>
        ) : null;
      case "story":
        return (
          <SlideUp key={i} delay={0.05}>
            <Story section={section} />
          </SlideUp>
        );
      case "gallery":
        return (
          <FadeIn key={i} delay={0.06}>
            <Gallery section={section} />
          </FadeIn>
        );
      case "gift-qr":
        return (
          <SlideUp key={i} delay={0.05}>
            <GiftQrSection section={section} />
          </SlideUp>
        );
      case "wishes":
        return <WishWall key={i} heading={section.heading} wishes={props.wishWall} />;
      case "rsvp":
        return props.canRespond ? (
          <RsvpForm key={i} heading={section.heading} slug={props.slug} guestToken={props.guestToken} />
        ) : null;
      default:
        return null;
    }
  });
}

function getHero(props: InvitationViewProps): Extract<InvitationSection, { kind: "hero" }> {
  const found = props.config.sections.find((s) => s.kind === "hero");
  if (found && found.kind === "hero") return found;
  return { kind: "hero", title: "Save The Date", subtitle: "Trân trọng kính mời", coverImage: "" };
}

function GuestGreeting({ name, color }: { name: string | null; color?: string }) {
  if (!name) return null;
  return (
    <div style={{ textAlign: "center", paddingTop: "1.25rem", fontSize: "0.95rem", color, opacity: 0.9 }}>
      Kính gửi <strong>{name}</strong>
    </div>
  );
}

function Shell({
  props,
  style,
  overlay,
  children,
}: {
  props: InvitationViewProps;
  style: CSSProperties;
  overlay?: ReactNode;
  children: ReactNode;
}) {
  const track = getMusicTrack(props.config.musicKey);
  return (
    <>
      <Banner show={props.showBanner} />
      <div style={{ minHeight: "100vh", position: "relative", overflowX: "hidden", ...style }}>
        {overlay}
        <div style={{ position: "relative", zIndex: 2, maxWidth: 740, margin: "0 auto" }}>
          <GuestGreeting name={props.guestName} />
          {track ? <MusicPlayer src={`/music/${track.key}`} title={track.title} /> : null}
          {children}
        </div>
      </div>
    </>
  );
}

/**
 * 13. Song Hỷ Hoàng Kim — Đỏ đô, vàng kim, biểu tượng chữ Song Hỷ 囍 và khung viền Á Đông.
 */
export function SongHyTemplate(props: InvitationViewProps) {
  const hero = getHero(props);
  return (
    <Shell
      props={props}
      overlay={<PetalFall color="#d46b6b" />}
      style={{
        background: "linear-gradient(180deg, #fdf6ec 0%, #f9ebd8 100%)",
        color: "#3a1215",
        fontFamily: "Georgia, 'Times New Roman', serif",
        ["--wed-primary" as string]: "#8b1e24",
      }}
    >
      <FadeIn>
        <section
          style={{
            margin: "1.25rem 1rem 2rem",
            padding: "2.75rem 1.5rem 2.25rem",
            background: "linear-gradient(180deg, #7d151b 0%, #580d12 100%)",
            color: "#f9e7c8",
            borderRadius: 18,
            border: "2px solid #d4af37",
            boxShadow: "0 14px 36px rgba(90, 14, 19, 0.25)",
            textAlign: "center",
            position: "relative",
          }}
        >
          <div
            style={{
              width: 68,
              height: 68,
              borderRadius: "50%",
              border: "2px solid #d4af37",
              margin: "0 auto 1rem",
              display: "grid",
              placeItems: "center",
              fontSize: "2rem",
              color: "#f5d782",
              background: "rgba(212, 175, 55, 0.12)",
            }}
            aria-label="Biểu tượng Song Hỷ"
          >
            囍
          </div>
          <p style={{ letterSpacing: "0.26em", textTransform: "uppercase", fontSize: "0.75rem", color: "#e8c87a" }}>
            {hero.subtitle || "Trân Trọng Kính Mời"}
          </p>
          <h1 style={{ fontSize: "clamp(2rem, 7.5vw, 3.3rem)", margin: "0.6rem 0 1.25rem", color: "#fff8eb" }}>
            {hero.title}
          </h1>
          {hero.coverImage ? (
            <div
              style={{
                maxWidth: 340,
                margin: "0 auto",
                padding: 8,
                border: "1px solid rgba(212, 175, 55, 0.65)",
                borderRadius: 12,
                background: "rgba(255, 255, 255, 0.06)",
              }}
            >
              <img
                src={hero.coverImage}
                alt={hero.title}
                style={{ width: "100%", aspectRatio: "3/4", objectFit: "cover", borderRadius: 8, display: "block" }}
              />
            </div>
          ) : null}
        </section>
      </FadeIn>
      {renderBodySections(props)}
    </Shell>
  );
}

/**
 * 14. Tạp Chí Vogue — Editorial Magazine B&W + Champagne Quiet Luxury.
 */
export function VogueTemplate(props: InvitationViewProps) {
  const hero = getHero(props);
  return (
    <Shell
      props={props}
      style={{
        background: "#faf9f6",
        color: "#141414",
        fontFamily: "Georgia, 'Times New Roman', serif",
        ["--wed-primary" as string]: "#141414",
      }}
    >
      <FadeIn>
        <section style={{ padding: "1.75rem 1.25rem 2rem" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              borderTop: "2px solid #141414",
              borderBottom: "1px solid #141414",
              padding: "0.45rem 0",
              fontSize: "0.7rem",
              letterSpacing: "0.22em",
              textTransform: "uppercase",
              fontFamily: "system-ui, sans-serif",
            }}
          >
            <span>THE WEDDING ISSUE</span>
            <span>SPECIAL EDITION</span>
          </div>
          <div style={{ textAlign: "center", padding: "1.5rem 0 1.25rem" }}>
            <p
              style={{
                fontFamily: "system-ui, sans-serif",
                letterSpacing: "0.28em",
                fontSize: "0.72rem",
                textTransform: "uppercase",
                color: "#8c744c",
                marginBottom: "0.4rem",
              }}
            >
              {hero.subtitle || "SAVE THE DATE"}
            </p>
            <h1
              style={{
                fontSize: "clamp(2.3rem, 9vw, 4rem)",
                fontWeight: 400,
                letterSpacing: "0.06em",
                textTransform: "uppercase",
                lineHeight: 1.08,
                margin: 0,
              }}
            >
              {hero.title}
            </h1>
          </div>
          {hero.coverImage ? (
            <figure style={{ margin: 0, position: "relative" }}>
              <img
                src={hero.coverImage}
                alt={hero.title}
                style={{
                  width: "100%",
                  aspectRatio: "4/5",
                  objectFit: "cover",
                  display: "block",
                  filter: "contrast(1.04)",
                }}
              />
              <figcaption
                style={{
                  marginTop: "0.6rem",
                  display: "flex",
                  justifyContent: "space-between",
                  fontFamily: "system-ui, sans-serif",
                  fontSize: "0.72rem",
                  letterSpacing: "0.14em",
                  textTransform: "uppercase",
                  color: "#6b655c",
                }}
              >
                <span>NO. 01 · FOREVER</span>
                <span>EDITORIAL ARCHIVE</span>
              </figcaption>
            </figure>
          ) : null}
        </section>
      </FadeIn>
      {renderBodySections(props)}
    </Shell>
  );
}

/**
 * 15. Vườn Lá Sage — Khung ảnh vòm cung (Arch Frame) & lá ô-liu SVG vẽ nét mảnh.
 */
export function SageArchTemplate(props: InvitationViewProps) {
  const hero = getHero(props);
  return (
    <Shell
      props={props}
      style={{
        background: "linear-gradient(180deg, #fbf9f5 0%, #f1f5ee 100%)",
        color: "#26362e",
        fontFamily: "Georgia, 'Times New Roman', serif",
        ["--wed-primary" as string]: "#4a675a",
      }}
    >
      <FadeIn>
        <section style={{ padding: "2.25rem 1.25rem 2rem", textAlign: "center" }}>
          <svg width="72" height="32" viewBox="0 0 72 32" fill="none" style={{ margin: "0 auto 0.75rem" }} aria-hidden="true">
            <path d="M6 26C18 18 28 12 36 4C44 12 54 18 66 26" stroke="#4a675a" strokeWidth="1.2" />
            <ellipse cx="24" cy="14" rx="6" ry="3" transform="rotate(-25 24 14)" stroke="#4a675a" strokeWidth="1" />
            <ellipse cx="48" cy="14" rx="6" ry="3" transform="rotate(25 48 14)" stroke="#4a675a" strokeWidth="1" />
          </svg>
          <p style={{ letterSpacing: "0.22em", textTransform: "uppercase", fontSize: "0.75rem", color: "#4a675a" }}>
            {hero.subtitle || "Trân trọng kính mời"}
          </p>
          <h1 style={{ fontSize: "clamp(2rem, 8vw, 3.4rem)", margin: "0.5rem 0 1.5rem", fontWeight: 500 }}>
            {hero.title}
          </h1>
          {hero.coverImage ? (
            <div
              style={{
                maxWidth: 340,
                margin: "0 auto",
                padding: 10,
                border: "1px solid rgba(74, 103, 90, 0.4)",
                borderRadius: "200px 200px 16px 16px",
                background: "#ffffff",
              }}
            >
              <img
                src={hero.coverImage}
                alt={hero.title}
                style={{
                  width: "100%",
                  aspectRatio: "3/4",
                  objectFit: "cover",
                  borderRadius: "190px 190px 10px 10px",
                  display: "block",
                }}
              />
            </div>
          ) : null}
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              gap: "0.5rem",
              marginTop: "1.5rem",
              fontSize: "0.78rem",
              color: "#4a675a",
            }}
          >
            <span>Dress code:</span>
            {["#f4efe6", "#c6d3c5", "#6c8475", "#354a3f"].map((hex) => (
              <span
                key={hex}
                style={{
                  width: 18,
                  height: 18,
                  borderRadius: "50%",
                  background: hex,
                  border: "1px solid rgba(0,0,0,0.12)",
                  display: "inline-block",
                }}
              />
            ))}
          </div>
        </section>
      </FadeIn>
      {renderBodySections(props)}
    </Shell>
  );
}

/**
 * 16. Dải Phim Điện Ảnh — Cuộn phim 35mm cổ điển & tông xanh biển đêm.
 */
export function CinemaFilmTemplate(props: InvitationViewProps) {
  const hero = getHero(props);
  return (
    <Shell
      props={props}
      style={{
        background: "#f5f2eb",
        color: "#1b3a4b",
        fontFamily: "'Segoe UI', system-ui, sans-serif",
        ["--wed-primary" as string]: "#1b3a4b",
      }}
    >
      <FadeIn>
        <section
          style={{
            margin: "1.25rem 1rem 2rem",
            background: "#132936",
            color: "#f5efe6",
            borderRadius: 16,
            padding: "1.5rem 1.25rem 2rem",
            boxShadow: "0 14px 32px rgba(19, 41, 54, 0.25)",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontFamily: "monospace",
              fontSize: "0.72rem",
              color: "#e0c097",
              marginBottom: "1rem",
              letterSpacing: "0.1em",
            }}
          >
            <span>● REC 24FPS</span>
            <span>LOVE FILM · 35MM</span>
          </div>
          {hero.coverImage ? (
            <div
              style={{
                borderTop: "10px dashed rgba(245, 239, 230, 0.25)",
                borderBottom: "10px dashed rgba(245, 239, 230, 0.25)",
                padding: "0.75rem 0",
                marginBottom: "1.25rem",
              }}
            >
              <img
                src={hero.coverImage}
                alt={hero.title}
                style={{ width: "100%", aspectRatio: "16/10", objectFit: "cover", borderRadius: 6, display: "block" }}
              />
            </div>
          ) : null}
          <div style={{ textAlign: "center" }}>
            <p style={{ letterSpacing: "0.22em", textTransform: "uppercase", fontSize: "0.75rem", color: "#e0c097" }}>
              {hero.subtitle || "Trân trọng kính mời"}
            </p>
            <h1 style={{ fontSize: "clamp(2rem, 8vw, 3.2rem)", fontFamily: "Georgia, serif", margin: "0.45rem 0 0" }}>
              {hero.title}
            </h1>
          </div>
        </section>
      </FadeIn>
      {renderBodySections(props)}
    </Shell>
  );
}

/**
 * 17. Đêm Sao Lãng Mạn — Bầu trời sao lấp lánh CSS-first & trăng khuyết vàng champagne.
 */
export function CelestialTemplate(props: InvitationViewProps) {
  const hero = getHero(props);
  const stars = [
    { top: "6%", left: "14%", size: 3, delay: "0s" },
    { top: "12%", left: "78%", size: 4, delay: "1.2s" },
    { top: "24%", left: "26%", size: 2, delay: "0.6s" },
    { top: "18%", left: "88%", size: 3, delay: "2.1s" },
    { top: "32%", left: "10%", size: 3, delay: "1.7s" },
    { top: "40%", left: "84%", size: 2, delay: "0.9s" },
  ];

  return (
    <Shell
      props={props}
      overlay={
        <div aria-hidden="true" style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 1 }}>
          <style>{`
            @keyframes wed-star-twinkle {
              0%, 100% { opacity: 0.25; transform: scale(0.9); }
              50% { opacity: 0.95; transform: scale(1.25); }
            }
            @media (prefers-reduced-motion: reduce) {
              .wed-star { animation: none !important; opacity: 0.5 !important; }
            }
          `}</style>
          {stars.map((s, i) => (
            <span
              key={i}
              className="wed-star"
              style={{
                position: "absolute",
                top: s.top,
                left: s.left,
                width: s.size,
                height: s.size,
                borderRadius: "50%",
                background: "#f3d88b",
                boxShadow: "0 0 8px rgba(243, 216, 139, 0.8)",
                animation: `wed-star-twinkle 3.2s ease-in-out ${s.delay} infinite`,
              }}
            />
          ))}
        </div>
      }
      style={{
        background: "linear-gradient(180deg, #0c1324 0%, #16213d 55%, #1d2642 100%)",
        color: "#f3ede2",
        fontFamily: "Georgia, 'Times New Roman', serif",
        ["--wed-primary" as string]: "#d8b86a",
      }}
    >
      <FadeIn>
        <section style={{ padding: "2.75rem 1.5rem 2rem", textAlign: "center" }}>
          <div style={{ fontSize: "1.6rem", color: "#e5c77b", marginBottom: "0.5rem" }} aria-hidden="true">
            ☾ ✦ ☽
          </div>
          <p style={{ letterSpacing: "0.26em", textTransform: "uppercase", fontSize: "0.74rem", color: "#e5c77b" }}>
            {hero.subtitle || "Written In The Stars"}
          </p>
          <h1 style={{ fontSize: "clamp(2.1rem, 8vw, 3.5rem)", margin: "0.6rem 0 1.5rem", color: "#fffaf0" }}>
            {hero.title}
          </h1>
          {hero.coverImage ? (
            <div
              style={{
                maxWidth: 340,
                margin: "0 auto",
                padding: 8,
                borderRadius: 18,
                border: "1px solid rgba(229, 199, 123, 0.45)",
                background: "rgba(255, 255, 255, 0.05)",
              }}
            >
              <img
                src={hero.coverImage}
                alt={hero.title}
                style={{ width: "100%", aspectRatio: "3/4", objectFit: "cover", borderRadius: 12, display: "block" }}
              />
            </div>
          ) : null}
        </section>
      </FadeIn>
      {renderBodySections(props)}
    </Shell>
  );
}
