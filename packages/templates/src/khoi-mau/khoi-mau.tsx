import { Actions, AlbumRowView, Calendar, Cover, daysLeftText, enter, EventBlock, inviteName, Photo, seeYou, Signature, two, Wishes, Words } from "../kit/parts";
import type { CardProps } from "../kit/types";
import type { PersonView } from "@wedding/core/client";
import "./khoi-mau.css";

function Family({ title, parents, from }: { title: string; parents: string[]; from: "l" | "r" }) {
  return (
    <div {...enter(from)}>
      <h3 className="s">{title}</h3>
      {parents.map((p) => (
        <p key={p}>{p}</p>
      ))}
    </div>
  );
}

function Portrait({ person, role, right = false }: { person: PersonView; role: string; right?: boolean }) {
  if (!person.photo) return null;
  return (
    <section className={right ? "who b" : "who"} data-drift>
      <figure className={right ? "r w rv" : "w rv"}>
        <div>
          <Photo photo={person.photo} alt={role} />
        </div>
      </figure>
      <p {...enter("u", 1.2, "t s")}>
        {person.name}
        <small>{role}</small>
      </p>
    </section>
  );
}

/** Khối màu, bản 1. */
export function KhoiMau({ card, guestName, wishes }: CardProps) {
  const { day, bride, groom } = card;
  return (
    <div className="k" data-parallax>
      <section className="open">
        <div className="bk" />
        {day && (
          <p className="ng s">
            {two(day.day)}
            <br />
            {two(day.month)}
            <small>
              {day.weekday}
              <br />
              {day.year}
            </small>
          </p>
        )}
        <figure>
          <Cover card={card} />
        </figure>
        <div className="nm">
          <h1 className="s">
            <span data-fit="43,25">{bride.name}</span>{" "}
            <span data-fit="43,25">
              <i>và</i>
              {groom.name}
            </span>
          </h1>
        </div>
      </section>

      <section className="inv">
        <h2 className="s">
          <Words text={`Kính mời\n${inviteName(guestName)}`} />
        </h2>
        <p {...enter("u", 1.2)}>{card.message}</p>
      </section>

      {bride.parents.length + groom.parents.length > 0 && (
        <section className="fam">
          <Family title="Nhà gái" parents={bride.parents} from="l" />
          <Family title="Nhà trai" parents={groom.parents} from="r" />
        </section>
      )}

      <Portrait person={bride} role="Cô dâu" />
      <Portrait person={groom} role="Chú rể" right />

      {day && (
        <section className="date">
          <p className="so s" aria-hidden="true" data-count={day.day} data-drift>
            {day.day}
          </p>
          <h2 className="h s">
            <Words text={`${day.weekday}\n${day.day} tháng ${day.month}, ${day.year}`} />
          </h2>
          <p {...enter("u", 2.4)}>{day.lunar}</p>
          {card.daysLeft !== null && <p {...enter("u", 3.6)}>{daysLeftText(card)}</p>}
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
        <section className="alb">
          {card.rows.map((r) => (
            <AlbumRowView key={r.photos[0]!.id} row={r} frame={(i) => (i % 2 ? "w rv r" : "w rv")} />
          ))}
        </section>
      )}

      <Wishes wishes={wishes}>
        <h2 className="s">
          <Words text="Lời chúc" />
        </h2>
      </Wishes>

      <section className="bye">
        <h2 className="s">
          <Words text={seeYou({ card, guestName })} />
        </h2>
        <Actions card={card} />
      </section>
      <Signature studio={card.studio} />
    </div>
  );
}
