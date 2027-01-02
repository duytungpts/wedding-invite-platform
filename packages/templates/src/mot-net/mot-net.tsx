import type { CSSProperties } from "react";
import { Actions, AlbumRowView, Calendar, Cover, daysLeftText, enter, EventBlock, inviteName, Lineage, Photo, Signature, WishList, Words, WIDE_SIZES } from "../kit/parts";
import type { CardProps } from "../kit/types";
import { Line } from "./line";
import "./mot-net.css";

const Hearts = () => (
  <div className="hearts" aria-hidden="true">
    <div>
      {Array.from({ length: 12 }, (_, i) => (
        <i
          key={i}
          style={{ "--x": `${((i * 61.8 + 4) % 96).toFixed(1)}%`, "--w": `${11 + (i % 4) * 4}px`, "--t": `${(10 + (i % 5) * 2.3).toFixed(1)}s`, "--dl": `${(-i * 1.7).toFixed(1)}s` } as CSSProperties}
        >
          <b>
            <svg viewBox="-12 -12 24 24">
              <path d="M0 9C-15 -2 -9 -12 0 -5C9 -12 15 -2 0 9Z" />
            </svg>
          </b>
        </i>
      ))}
    </div>
  </div>
);

const Gap = () => <div className="gap" data-mark="gap" />;

/** Một nét, bản 1. data-mark là mốc để nét vẽ đi qua, xem route.ts. */
export function MotNet({ card, guestName, wishes }: CardProps) {
  const { day, bride, groom } = card;
  return (
    <div className="n" data-parallax>
      <Hearts />
      <Line day={day ? `${day.day}-${day.month}-${day.year}` : ""} />
      <div className="top tx">
        <p {...enter("d")}>Trân trọng kính mời {inviteName(guestName)}</p>
        <h1 className="h wr rv" data-fit="84,44,150">
          <u>{bride.name}</u>
        </h1>
        <h1 className="h wr rv" data-fit="84,44,150">
          <u>{groom.name}</u>
        </h1>
      </div>
      <figure {...enter("o", 0, "cover")} data-mark="cover">
        <Cover card={card} sizes={WIDE_SIZES} />
      </figure>
      <div className="msg tx">
        <h2 className="h">
          <Words text="Chúng mình cưới" />
        </h2>
        <p>{card.message}</p>
      </div>

      <div className="pr">
        {bride.photo && (
          <figure {...enter("tl", 0, "fb")}>
            <Photo photo={bride.photo} alt="Cô dâu" sizes={WIDE_SIZES} />
          </figure>
        )}
        <div {...enter("r", 1.2, bride.photo ? "tb tx" : "tb tx full")}>
          <h2 className="h" data-fit="42,27,68">
            {bride.name}
          </h2>
          <p>
            <Lineage parents={bride.parents} of="Con gái" role="Cô dâu" />
          </p>
        </div>
        <div className="ring" data-mark="ring" />
        {groom.photo && (
          <figure {...enter("tr", 0, "fg")}>
            <Photo photo={groom.photo} alt="Chú rể" sizes={WIDE_SIZES} />
          </figure>
        )}
        <div {...enter("l", 1.2, groom.photo ? "tg tx" : "tg tx nofig")}>
          <h2 className="h" data-fit="42,27,68">
            {groom.name}
          </h2>
          <p>
            <Lineage parents={groom.parents} of="Con trai" role="Chú rể" />
          </p>
        </div>
      </div>

      {day && (
        <>
          <Gap />
          <div {...enter("l", 0, "dt tx")}>
            <h2 className="h">
              Tháng {day.month}, {day.year}
            </h2>
            <p>
              {day.weekday}, ngày {day.day}
              <br />
              {day.lunar}
            </p>
            {card.daysLeft !== null && <p>{daysLeftText(card)}</p>}
          </div>
          <div className="tx">
            <Calendar day={day} />
          </div>
        </>
      )}
      {card.events.map((e, i) => (
        <EventBlock key={i} event={e} />
      ))}
      {card.rows.map((r) => (
        <div key={r.photos[0]!.id}>
          <Gap />
          <AlbumRowView row={r} frame={(i) => (i % 2 ? "fx fx-tr" : "fx fx-tl")} sizes={WIDE_SIZES} />
        </div>
      ))}
      {wishes.length > 0 && (
        <>
          <Gap />
          <div className="wl tx">
            <h2 className="h">
              <Words text="Lời chúc" />
            </h2>
            <WishList wishes={wishes} />
          </div>
        </>
      )}
      <Gap />
      <div className="house" data-mark="house" />
      <div className="end tx">
        <h2 {...enter("z", 0, "h")}>Về chung một nhà</h2>
        <Actions card={card} />
      </div>
      <Signature studio={card.studio} />
    </div>
  );
}
