import type { PersonView } from "@wedding/core/client";
import { Actions, AlbumRowView, Calendar, Cover, daysLeftText, enter, EventBlock, Lineage, Photo, seeYou, Signature, Wishes, Words } from "../kit/parts";
import type { CardProps } from "../kit/types";
import "./thu-son.css";

export const Happiness = () => (
  <svg viewBox="0 0 100 96" aria-hidden="true">
    <path
      pathLength="1"
      fill="none"
      stroke="currentColor"
      strokeWidth="5"
      d="M4 12h92M27 2v20M73 2v20M10 22h34M56 22h34M12 31h30v14H12zM58 31h30v14H58zM20 45v11M34 45v11M66 45v11M80 45v11M2 58h96M12 68h30v24H12zM58 68h30v24H58z"
    />
  </svg>
);

function Person({ person, of, role, from }: { person: PersonView; of: string; role: string; from: "l" | "r" }) {
  return (
    <div {...enter(from)}>
      {person.photo && (
        <figure>
          <Photo photo={person.photo} alt={role} />
        </figure>
      )}
      <h2 className="s" data-fit="38,25">
        {person.name}
      </h2>
      <p>
        <Lineage parents={person.parents} of={of} role={role} />
      </p>
    </div>
  );
}

/** Thư son, bản 1. */
export function ThuSon({ card, guestName, wishes }: CardProps) {
  const { day, bride, groom } = card;
  return (
    <div className="ts">
      <section className="op">
        <p {...enter("d")}>
          {guestName ? (
            <>
              Trân trọng gửi <b>{guestName}</b>
            </>
          ) : (
            "Thiệp mời cưới"
          )}
        </p>
        <div className="cua">
          <figure>
            <Cover card={card} />
          </figure>
          <div className="canh">
            <Happiness />
          </div>
          <div className="canh">
            <Happiness />
          </div>
        </div>
        <h1 className="s">
          <span {...enter("z", 0, "ten")} data-fit="54,25">
            {bride.name}
          </span>{" "}
          <i>và</i>{" "}
          <span {...enter("z", 2.4, "ten")} data-fit="54,25">
            {groom.name}
          </span>
        </h1>
      </section>

      <section className="inv">
        <div className="hy" data-pin="pass">
          <Happiness />
        </div>
        <p {...enter("u", 1.2)}>{card.message}</p>
      </section>

      <section className="fam">
        <Person person={bride} of="Con gái" role="Cô dâu" from="l" />
        <Person person={groom} of="Con trai" role="Chú rể" from="r" />
      </section>

      {day && (
        <section className="date">
          <h2 {...enter("d", 0, "s")}>Ngày lành</h2>
          <div className="ba">
            <span {...enter("l")}>{day.weekday}</span>
            <b className="so" data-count={day.day}>
              {day.day}
            </b>
            <span {...enter("r")}>Tháng {day.month}</span>
          </div>
          <p {...enter("u", 1.2)}>
            {day.year}
            <br />
            {day.lunar}
          </p>
          {card.daysLeft !== null && <p {...enter("u", 2.4)}>{daysLeftText(card)}</p>}
          <Calendar day={day} />
        </section>
      )}

      {card.events.length > 0 && (
        <section className="evs">
          {card.events.map((e, i) => (
            <EventBlock key={i} event={e} />
          ))}
        </section>
      )}

      {card.rows.length > 0 && (
        <section className="alb" data-parallax>
          {card.rows.map((r) => (
            <AlbumRowView key={r.photos[0]!.id} row={r} frame={() => "fx fx-u"} />
          ))}
        </section>
      )}

      <Wishes wishes={wishes}>
        <h2 className="s">
          <Words text="Lời chúc" />
        </h2>
      </Wishes>

      <section className="bye">
        <div className="khep" data-pin="pass" aria-hidden="true">
          <span>
            <Happiness />
          </span>
          <span>
            <Happiness />
          </span>
        </div>
        <h2 className="s">
          <Words text={seeYou({ card, guestName })} />
        </h2>
        <Actions card={card} />
        <Signature studio={card.studio} />
      </section>
    </div>
  );
}
