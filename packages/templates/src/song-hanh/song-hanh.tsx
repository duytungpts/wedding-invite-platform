import type { PersonView, PhotoView } from "@wedding/core/client";
import { Actions, Calendar, Cover, daysLeftText, enter, EventBlock, inviteName, Lineage, Photo, seeYou, Signature, two, Wishes, Words, WIDE_SIZES } from "../kit/parts";
import type { CardProps } from "../kit/types";
import "./song-hanh.css";

/** Một ảnh tách làm hai nửa. Nửa sau chỉ để nhìn, trình đọc màn hình bỏ qua. */
function Halves({ photo, alt, first }: { photo: PhotoView; alt?: string; first?: boolean }) {
  return (
    <>
      <div className="nua">
        <Photo photo={photo} alt={alt} first={first} sizes={WIDE_SIZES} />
      </div>
      <div className="nua" aria-hidden="true">
        <Photo photo={photo} first={first} sizes={WIDE_SIZES} />
      </div>
    </>
  );
}

function Lane({ person, of, role }: { person: PersonView; of: string; role: string }) {
  return (
    <div className="ln" data-drift>
      {person.photo && (
        <figure>
          <Photo photo={person.photo} alt={role} sizes={WIDE_SIZES} />
        </figure>
      )}
      <div>
        <h2 data-fit="34,21,56">{person.name}</h2>
        <p>
          <Lineage parents={person.parents} of={of} role={role} />
        </p>
      </div>
    </div>
  );
}

const Wheel = ({ numbers }: { numbers: number[] }) => (
  <div className="cot">
    <div>
      {numbers.map((n, i) => (
        <b key={i}>{two(n)}</b>
      ))}
    </div>
  </div>
);
const around = (n: number, size: number) => ((n - 1 + size) % size) + 1;

/** Song hành, bản 1. */
export function SongHanh({ card, guestName, wishes }: CardProps) {
  const { day, bride, groom } = card;
  return (
    <div className="sh">
      <section className="op" data-pin="hold">
        <div className="stk">
          <h1 data-fit="58,19,112">{bride.name}</h1>
          <figure className="doi">{card.cover ? <Halves photo={card.cover} alt="Cô dâu và chú rể" first /> : <Cover card={card} sizes={WIDE_SIZES} />}</figure>
          <h1 className="g" data-fit="58,19,112">
            {groom.name}
          </h1>
        </div>
      </section>

      <section className="inv">
        <h2 {...enter("l")}>
          Kính mời
          <br />
          {inviteName(guestName)}
        </h2>
        <p {...enter("r", 1.2)}>{card.message}</p>
      </section>

      <section className="lan">
        <Lane person={bride} of="Con gái" role="Cô dâu" />
        <Lane person={groom} of="Con trai" role="Chú rể" />
      </section>

      {day && (
        <section className="date">
          <h2 {...enter("l")}>
            {day.weekday}, ngày {day.day}
            <br />
            tháng {day.month}, {day.year}
          </h2>
          <div className="cots" data-pin="pass" aria-hidden="true">
            <Wheel numbers={[3, 2, 1, 0].map((n) => around(day.day - n, 31))} />
            <Wheel numbers={[0, 1, 2, 3].map((n) => around(day.month + n, 12))} />
          </div>
          <p {...enter("r")}>{day.lunar}</p>
          {card.daysLeft !== null && <p {...enter("r", 1.2)}>{daysLeftText(card)}</p>}
          <Calendar day={day} />
        </section>
      )}

      {card.events.length > 0 && (
        <section className="evs">
          {card.events.map((e, i) => (
            <EventBlock key={i} event={e} from={i % 2 ? "r" : "l"} />
          ))}
        </section>
      )}

      {card.rows.length > 0 && (
        <section className="alb">
          {card.rows.map((r) => (
            <div key={r.photos[0]!.id} className={`row ${r.pattern} ${r.pattern.length === 1 ? "one" : ""}`} data-box>
              {r.photos.map((p, i) =>
                r.pattern[i] === "L" ? (
                  <figure key={p.id} className="L" data-pin="pass">
                    <div className="doi">
                      <Halves photo={p} />
                    </div>
                    {p.caption && <figcaption>{p.caption}</figcaption>}
                  </figure>
                ) : (
                  <figure key={p.id} className="P" data-drift>
                    <div>
                      <Photo photo={p} sizes={WIDE_SIZES} />
                    </div>
                    {p.caption && <figcaption>{p.caption}</figcaption>}
                  </figure>
                ),
              )}
            </div>
          ))}
        </section>
      )}

      <Wishes wishes={wishes}>
        <h2>
          <Words text="Lời chúc" />
        </h2>
      </Wishes>

      <section className="bye" data-pin="pass">
        <h2>
          <Words text={seeYou({ card, guestName })} />
        </h2>
        <Actions card={card} />
        <Signature studio={card.studio} />
      </section>
    </div>
  );
}
