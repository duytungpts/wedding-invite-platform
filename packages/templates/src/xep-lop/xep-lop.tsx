import type { ReactNode } from "react";
import type { PersonView } from "@wedding/core/client";
import { Actions, AlbumRowView, Calendar, Cover, daysLeftText, enter, EventBlock, inviteName, isLong, Lineage, Photo, seeYou, Signature, WishList, Words } from "../kit/parts";
import type { CardProps } from "../kit/types";
import "./xep-lop.css";

function Person({ person, of, role }: { person: PersonView; of: string; role: string }) {
  return (
    <div>
      {person.photo && (
        <figure {...enter("z")}>
          <Photo photo={person.photo} alt={role} />
        </figure>
      )}
      <h2 data-fit="42,26">{person.name}</h2>
      <p {...enter("u", 1.2)}>
        <Lineage parents={person.parents} of={of} role={role} />
      </p>
    </div>
  );
}

/** Xếp lớp, bản 1. Màu của lớp lặp lại theo bốn bậc, nên phần nào vắng thì các lớp sau tự đổi màu theo. */
export function XepLop({ card, guestName, wishes }: CardProps) {
  const { day, bride, groom } = card;
  const layers: { key: string; className?: string; body: ReactNode }[] = [];
  const add = (key: string, body: ReactNode, className = key) => layers.push({ key, body, className });

  add(
    "op",
    <>
      <h1 {...enter("l")} data-fit="58,30">
        {bride.name}
      </h1>
      <h1 {...enter("l", 1.2)} data-fit="58,30">
        và {groom.name}
      </h1>
      <figure>
        <Cover card={card} />
      </figure>
    </>,
  );
  add(
    "inv",
    <>
      <h2>
        <Words text={`Kính mời ${inviteName(guestName)}`} />
      </h2>
      {/* Lời mời dài mà hiện từng từ thì khách phải chờ */}
      {isLong(card.message) ? (
        <p {...enter("u", 1.2, "dai")}>{card.message}</p>
      ) : (
        <p>
          <Words text={card.message} />
        </p>
      )}
    </>,
  );

  const brideView = <Person person={bride} of="Con gái" role="Cô dâu" />;
  const groomView = <Person person={groom} of="Con trai" role="Chú rể" />;
  if (bride.photo || groom.photo) {
    if (bride.photo || bride.parents.length) add("bride", brideView, "ng");
    if (groom.photo || groom.parents.length) add("groom", groomView, "ng r");
  } else if (bride.parents.length || groom.parents.length) {
    add(
      "family",
      <>
        {brideView}
        {groomView}
      </>,
      "ng",
    );
  }

  if (day) {
    add(
      "date",
      <>
        <p className="so" data-count={day.day}>
          {day.day}
        </p>
        <h2>
          <Words text={`${day.weekday}, tháng ${day.month}\nnăm ${day.year}`} />
        </h2>
        <p {...enter("u", 2.4)}>{day.lunar}</p>
        {card.daysLeft !== null && <p {...enter("u", 3.6)}>{daysLeftText(card)}</p>}
        <Calendar day={day} />
      </>,
    );
  }
  if (card.events.length) {
    add(
      "events",
      <div className="evs">
        {card.events.map((e, i) => (
          <EventBlock key={i} event={e} />
        ))}
      </div>,
    );
  }
  for (const r of card.rows) add(r.photos[0]!.id, <AlbumRowView row={r} frame={(i) => (i % 2 ? "fx fx-tr" : "fx fx-tl")} />, "alb");
  if (wishes.length) {
    add(
      "wl",
      <>
        <h2>
          <Words text="Lời chúc" />
        </h2>
        <WishList wishes={wishes} />
      </>,
    );
  }
  add(
    "bye",
    <>
      <h2>
        <Words text={seeYou({ card, guestName })} />
      </h2>
      <Actions card={card} />
      <Signature studio={card.studio} />
    </>,
  );

  return (
    <div className="xl">
      {layers.map(({ key, className, body }, i) => (
        <section key={key} className={`lp l${i % 4} ${className}`} data-layer>
          <div className="ruot">{body}</div>
        </section>
      ))}
    </div>
  );
}
