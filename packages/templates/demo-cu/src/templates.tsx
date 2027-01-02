import type { CSSProperties } from "react";
import { getMusicTrack } from "@wedding/core";
import type { InvitationViewProps } from "./types";
import { CoupleInfo, EventsList, Gallery, Hero, Story, WishWall } from "./sections";
import { RsvpForm } from "./rsvp-form";
import { CountdownSection, FadeIn, PetalFall, SlideUp } from "./motion";
import { MusicPlayer } from "./music-player";
import { GiftQrSection } from "./gift-qr";

function find<T extends { kind: string }>(sections: T[], kind: string): T | undefined {
  return sections.find((s) => s.kind === kind) as T | undefined;
}

interface VariantOptions {
  style: CSSProperties;
  petals?: string;
  frameBorder?: string;
  motif?: "floral" | "royal" | "minimal";
}

function renderOrdered(props: InvitationViewProps, options: VariantOptions) {
  const { config } = props;
  const firstEventDate = props.events[0]?.datetime ?? null;
  const musicTrack = getMusicTrack(config.musicKey);

  return (
    <div
      style={{
        minHeight: "100vh",
        color: config.theme.secondary,
        background: "var(--wed-bg)",
        position: "relative",
        ...options.style,
      }}
    >
      {options.petals ? <PetalFall color={options.petals} /> : null}
      <div
        style={{
          position: "relative",
          zIndex: 2,
          maxWidth: 760,
          margin: "0 auto",
          border: options.frameBorder,
        }}
      >
        {props.guestName ? (
          <div style={{ textAlign: "center", paddingTop: "1.5rem", fontSize: "0.95rem", opacity: 0.85 }}>
            Kính gửi <strong>{props.guestName}</strong>
          </div>
        ) : null}
        {musicTrack ? (
          <MusicPlayer src={`/music/${musicTrack.key}`} title={musicTrack.title} />
        ) : null}
        {config.sections.map((section, i) => {
          switch (section.kind) {
            case "hero":
              return (
                <FadeIn key={i}>
                  <Hero section={section} motif={options.motif} />
                </FadeIn>
              );
            case "couple-info":
              return (
                <SlideUp key={i} delay={0.05}>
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
                <FadeIn key={i} delay={0.08}>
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
        })}
      </div>
    </div>
  );
}

function Banner({ show }: { show: boolean }) {
  if (!show) return null;
  return (
    <div
      style={{
        background: "var(--wed-accent-banner, #b3402e)",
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

function wrap(component: (props: InvitationViewProps) => React.ReactNode) {
  return function Template(props: InvitationViewProps) {
    return (
      <>
        <Banner show={props.showBanner} />
        {component(props)}
      </>
    );
  };
}

/** 1. Cổ điển: serif, nền ngà, căn giữa trang trọng */
export const ClassicTemplate = wrap((props) =>
  renderOrdered(props, {
    style: {
      fontFamily: "Georgia, 'Times New Roman', serif",
      ["--wed-bg" as string]: "#faf6ef",
      ["--wed-primary" as string]: props.config.theme.primary,
    },
  }),
);

/** 2. Hiện đại: sans, khoảng trắng rộng */
export const ModernTemplate = wrap((props) =>
  renderOrdered(props, {
    style: {
      fontFamily: "'Segoe UI', system-ui, sans-serif",
      ["--wed-bg" as string]: "#f4f6f5",
      ["--wed-primary" as string]: props.config.theme.primary,
    },
  }),
);

/** 3. Korea: pastel mềm, cánh hoa nhẹ */
export const KoreaTemplate = wrap((props) =>
  renderOrdered(props, {
    petals: "#e9b3bd",
    style: {
      fontFamily: "'Segoe UI', system-ui, sans-serif",
      ["--wed-bg" as string]: "#fdf3f4",
      ["--wed-primary" as string]: props.config.theme.primary,
    },
  }),
);

/** 4. Rực rỡ: đỏ hỷ + điểm nhấn vàng kim */
export const VibrantTemplate = wrap((props) =>
  renderOrdered(props, {
    petals: "#e0534f",
    frameBorder: "2px solid rgba(201, 42, 42, 0.22)",
    style: {
      fontFamily: "Georgia, 'Times New Roman', serif",
      ["--wed-bg" as string]: "linear-gradient(180deg, #fff5f2 0%, #fde8e4 100%)",
      ["--wed-primary" as string]: props.config.theme.primary,
    },
  }),
);

/** 5. Vintage: giấy cổ sepia + khung đôi */
export const VintageTemplate = wrap((props) =>
  renderOrdered(props, {
    frameBorder: "3px double rgba(127, 85, 57, 0.35)",
    style: {
      fontFamily: "Georgia, 'Times New Roman', serif",
      ["--wed-bg" as string]: "#f4ece1",
      ["--wed-primary" as string]: props.config.theme.primary,
    },
  }),
);

/** 6. Tối giản: trắng tinh khiết, nhịp chữ thoáng */
export const MinimalTemplate = wrap((props) =>
  renderOrdered(props, {
    motif: "minimal",
    style: {
      fontFamily: "system-ui, -apple-system, sans-serif",
      letterSpacing: "0.01em",
      ["--wed-bg" as string]: "#ffffff",
      ["--wed-primary" as string]: props.config.theme.primary,
    },
  }),
);

/** 7. Hoa: nền phấn hoa + cánh hoa rơi */
export const FloralTemplate = wrap((props) =>
  renderOrdered(props, {
    petals: "#d88ca3",
    style: {
      fontFamily: "Georgia, 'Times New Roman', serif",
      ["--wed-bg" as string]: "linear-gradient(180deg, #fff7fa 0%, #f9eef3 100%)",
      ["--wed-primary" as string]: props.config.theme.primary,
    },
  }),
);

/** 8. Biển: xanh đại dương thanh mát */
export const CoastalTemplate = wrap((props) =>
  renderOrdered(props, {
    style: {
      fontFamily: "'Segoe UI', system-ui, sans-serif",
      ["--wed-bg" as string]: "linear-gradient(180deg, #f2f9fb 0%, #e4f2f7 100%)",
      ["--wed-primary" as string]: props.config.theme.primary,
    },
  }),
);

/** 9. Núi: xanh thông mộc mạc */
export const MountainTemplate = wrap((props) =>
  renderOrdered(props, {
    style: {
      fontFamily: "Georgia, serif",
      ["--wed-bg" as string]: "linear-gradient(180deg, #f4f7f4 0%, #e6efe8 100%)",
      ["--wed-primary" as string]: props.config.theme.primary,
    },
  }),
);

/** 10. Đương đại: editorial sắc nét */
export const ContemporaryTemplate = wrap((props) =>
  renderOrdered(props, {
    style: {
      fontFamily: "'Segoe UI', system-ui, sans-serif",
      ["--wed-bg" as string]: "#f6f6fc",
      ["--wed-primary" as string]: props.config.theme.primary,
    },
  }),
);

/** 11. Hoàng gia: nền đêm sang trọng, chữ kem & vàng kim */
export const RoyalTemplate = wrap((props) =>
  renderOrdered(props, {
    motif: "royal",
    frameBorder: "1px solid rgba(200, 164, 93, 0.45)",
    style: {
      fontFamily: "Georgia, 'Times New Roman', serif",
      color: "#f5efe6",
      ["--wed-bg" as string]: "linear-gradient(180deg, #1b1726 0%, #2a2135 100%)",
      ["--wed-primary" as string]: props.config.theme.primary,
    },
  }),
);

/** 12. Thanh lịch VN: đỏ trầm & kem lụa Á Đông */
export const VietnamTemplate = wrap((props) =>
  renderOrdered(props, {
    petals: "#d67b72",
    frameBorder: "2px solid rgba(158, 42, 43, 0.3)",
    style: {
      fontFamily: "Georgia, 'Times New Roman', serif",
      ["--wed-bg" as string]: "linear-gradient(180deg, #fcf6ec 0%, #f8ebd9 100%)",
      ["--wed-primary" as string]: props.config.theme.primary,
    },
  }),
);

export { find as findSection };
