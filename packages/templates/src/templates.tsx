import type { CSSProperties } from "react";
import type { InvitationViewProps } from "./types";
import { CoupleInfo, EventsList, Gallery, Hero, Story, WishWall } from "./sections";
import { RsvpForm } from "./rsvp-form";

function find<T extends { kind: string }>(sections: T[], kind: string): T | undefined {
  return sections.find((s) => s.kind === kind) as T | undefined;
}

function renderOrdered(props: InvitationViewProps, style: CSSProperties) {
  const { config } = props;
  return (
    <div style={{ minHeight: "100vh", color: config.theme.secondary, background: "var(--wed-bg)", ...style }}>
      {props.guestName ? (
        <div style={{ textAlign: "center", paddingTop: "1.5rem", fontSize: "0.95rem", opacity: 0.8 }}>
          Kính gửi <strong>{props.guestName}</strong>
        </div>
      ) : null}
      {config.sections.map((section, i) => {
        switch (section.kind) {
          case "hero":
            return <Hero key={i} section={section} />;
          case "couple-info":
            return <CoupleInfo key={i} section={section} />;
          case "events":
            return props.events.length > 0 ? (
              <EventsList key={i} heading={section.heading} events={props.events} />
            ) : null;
          case "story":
            return <Story key={i} section={section} />;
          case "gallery":
            return <Gallery key={i} section={section} />;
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

/** Cổ điển: serif, nền ngà, căn giữa trang trọng */
export const ClassicTemplate = wrap((props) =>
  renderOrdered(props, {
    fontFamily: "Georgia, 'Times New Roman', serif",
    ["--wed-bg" as string]: "#faf6ef",
    ["--wed-primary" as string]: props.config.theme.primary,
  }),
);

/** Hiện đại: sans, khoảng trắng rộng, các khối căn trái */
export const ModernTemplate = wrap((props) =>
  renderOrdered(props, {
    fontFamily: "'Segoe UI', system-ui, sans-serif",
    ["--wed-bg" as string]: "#f4f6f5",
    ["--wed-primary" as string]: props.config.theme.primary,
  }),
);

/** Korea: pastel mềm, bo tròn nhiều */
export const KoreaTemplate = wrap((props) =>
  renderOrdered(props, {
    fontFamily: "'Segoe UI', system-ui, sans-serif",
    ["--wed-bg" as string]: "#fdf3f4",
    ["--wed-primary" as string]: props.config.theme.primary,
  }),
);

export { find as findSection };
