import { Fragment, type CSSProperties, type ReactNode } from "react";
import type { AlbumRow, CardView, EventView, PhotoView } from "@wedding/core/client";
import type { CardProps } from "./types";

// Mảnh dùng chung để dựng mẫu. Mọi chuyển động chỉ bật khi trang có lớp "live".

export type Enter = "u" | "d" | "l" | "r" | "z" | "o" | "tl" | "tr";

/** Hướng vào của một phần tử khi cuộn tới, `step` là thứ tự so với phần tử bên cạnh. */
export function enter(from: Enter, step = 0, className = ""): { className: string; style: CSSProperties } {
  return { className: `fx fx-${from} ${className}`.trim(), style: { "--i": step } as CSSProperties };
}

/** Chữ hiện từng từ một. "\n" xuống dòng. */
export function Words({ text }: { text: string }) {
  let n = 0;
  return text.split("\n").map((line, l) => (
    <Fragment key={l}>
      {l > 0 && <br />}
      {line.split(/ +/).map((w, i) => (
        <Fragment key={i}>
          {i > 0 && " "}
          <span {...enter("u", n++ * 1.4, "wd")}>{w}</span>
        </Fragment>
      ))}
    </Fragment>
  ));
}

/** Cỡ ảnh cho mẫu có bố cục máy tính riêng. */
export const WIDE_SIZES = "(max-width: 430px) 100vw, (max-width: 899px) 430px, 50vw";

export function Photo({ photo, alt = "", first = false, sizes = "(max-width: 430px) 100vw, 430px" }: { photo: PhotoView; alt?: string; first?: boolean; sizes?: string }) {
  return (
    <img
      src={photo.src}
      srcSet={photo.srcSet}
      sizes={sizes}
      width={photo.width}
      height={photo.height}
      alt={photo.caption || alt}
      draggable={false}
      loading={first ? "eager" : "lazy"}
      fetchPriority={first ? "high" : undefined}
      decoding="async"
      data-id={photo.id}
      data-ratio={photo.width / photo.height}
      data-x={photo.focus.x}
      data-y={photo.focus.y}
      className={photo.whole ? "all" : undefined}
      style={{ objectPosition: photo.whole ? "50% 50%" : `${photo.focus.x * 100}% ${photo.focus.y * 100}%` }}
    />
  );
}

export function Cover({ card, sizes }: { card: CardView; sizes?: string }) {
  return card.cover ? <Photo photo={card.cover} alt="Cô dâu và chú rể" first sizes={sizes} /> : <div className="nocover">Chưa có ảnh bìa</div>;
}

export function AlbumRowView({ row, frame, sizes }: { row: AlbumRow<PhotoView>; frame: (index: number) => string; sizes?: string }) {
  return (
    <div className={`row ${row.pattern} ${row.pattern.length === 1 ? "one" : ""}`} data-box>
      {row.photos.map((p, i) => (
        <figure key={p.id} className={`${row.pattern[i]} ${frame(i)}`}>
          <div>
            <Photo photo={p} sizes={sizes} />
          </div>
          {p.caption && <figcaption {...enter("u")}>{p.caption}</figcaption>}
        </figure>
      ))}
    </div>
  );
}

export function Calendar({ day }: { day: NonNullable<CardView["day"]> }) {
  return (
    <div className="cal">
      {["T2", "T3", "T4", "T5", "T6", "T7", "CN"].map((x, i) => (
        <b key={x} {...enter("z", i)}>
          {x}
        </b>
      ))}
      {Array.from({ length: day.monthLength }, (_, i) => {
        const p = enter("z", (i % 7) * 0.9, i + 1 === day.day ? "x" : "");
        return (
          <span key={i} className={p.className} style={i ? p.style : { ...p.style, gridColumn: day.offset + 1 }}>
            {i + 1}
          </span>
        );
      })}
    </div>
  );
}

export function EventBlock({ event, from }: { event: EventView; from?: Enter }) {
  return (
    <div {...(from ? enter(from, 0, "ev") : { className: "ev" })}>
      <h3 className="h s">
        <Words text={event.label} />
      </h3>
      {event.when && <p {...enter("u", 1.2)}>{event.when}</p>}
      <p {...enter("u", 2.4)}>{event.venue ? <b>{event.venue}</b> : "Chưa có địa điểm"}</p>
      {event.address && <p {...enter("u", 3.6)}>{event.address}</p>}
      {event.mapUrl && (
        <a {...enter("u", 4.8, "lk")} href={event.mapUrl} target="_blank" rel="noopener noreferrer">
          Xem đường đi
        </a>
      )}
    </div>
  );
}

export function Actions({ card }: { card: CardView }) {
  return (
    <div className="acts">
      <button type="button" {...enter("z", 0, "btn")} data-open="rsvp">
        Xác nhận tham dự
      </button>
      {card.hasGift && (
        <button type="button" {...enter("z", 1.2, "btn o")} data-open="gift">
          Gửi mừng cưới
        </button>
      )}
    </div>
  );
}

export function Signature({ studio }: { studio: CardView["studio"] }) {
  if (!studio) return null;
  return (
    <p {...enter("u", 0, "st")}>
      Thiệp do{" "}
      <a href={studio.url} target="_blank" rel="noopener">
        {studio.name}
      </a>{" "}
      thực hiện
      <br />
      <button type="button" className="lk hoi" data-open="lead">
        Nhờ studio làm thiệp cho tôi
      </button>
    </p>
  );
}

export function WishList({ wishes }: { wishes: CardProps["wishes"] }) {
  return wishes.map((w, i) => (
    <p key={i} {...enter(i % 2 ? "r" : "l")}>
      <q>{w.text}</q>
      <br />
      <b>{w.name}</b>
    </p>
  ));
}

export function Wishes({ wishes, children }: { wishes: CardProps["wishes"]; children: ReactNode }) {
  if (!wishes.length) return null;
  return (
    <section className="wl">
      {children}
      <WishList wishes={wishes} />
    </section>
  );
}

/** Tên ngắn không bị ngắt giữa chừng khi xuống dòng. */
export const inviteName = (name: string | null) => (!name ? "bạn" : name.length > 14 ? name : name.replace(/ /g, "\u00a0"));

export const seeYou = (props: { card: CardView; guestName: string | null }) =>
  `Hẹn gặp ${inviteName(props.guestName)}\n${props.card.day ? `ngày ${props.card.day.day} tháng ${props.card.day.month}` : "trong ngày cưới"}`;

export const two = (n: number) => String(n).padStart(2, "0");

/** "Con gái của / Ông An / Bà Bình", hoặc vai trò khi không nhập tên bố mẹ. */
export function Lineage({ parents, of, role }: { parents: string[]; of: string; role: string }) {
  if (!parents.length) return role;
  return [`${of} của`, ...parents].map((line, i) => (
    <Fragment key={i}>
      {i > 0 && <br />}
      {line}
    </Fragment>
  ));
}

export const daysLeftText = (card: CardView) => (card.daysLeft === null ? null : card.daysLeft === 0 ? "Hôm nay là ngày cưới" : `Còn ${card.daysLeft} ngày`);

export const isLong = (message: string) => message.length > 140;
