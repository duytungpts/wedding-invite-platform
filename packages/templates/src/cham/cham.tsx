import type { PersonView } from "@wedding/core/client";
import { Actions, Calendar, Cover, daysLeftText, enter, EventBlock, inviteName, isLong, Lineage, Photo, seeYou, Signature, Wishes, Words, WIDE_SIZES } from "../kit/parts";
import type { CardProps } from "../kit/types";
import "./cham.css";

function Circle({ person, side, role }: { person: PersonView; side: "b" | "g"; role: string }) {
  return (
    <div className={`ci ${side}`}>
      {person.photo ? <Photo photo={person.photo} alt={role} sizes={WIDE_SIZES} /> : <b aria-hidden="true">{person.name.trim().split(/\s+/).pop()![0]}</b>}
      {side === "g" && <i />}
    </div>
  );
}

/** Lời mời tách từng từ để sáng dần theo tay cuộn. */
const Spoken = ({ text }: { text: string }) => text.split(/(\s+)/).map((w, i) => (w.trim() ? <span key={i}>{w}</span> : w));

/** Chạm, bản 1. */
export function Cham({ card, guestName, wishes }: CardProps) {
  const { day, bride, groom } = card;
  // Tên phải xuống dòng thì ảnh nhỏ lại để nhường chỗ, không cắt tên
  const longNames = Math.max(bride.name.length, groom.name.length) > 18;
  return (
    <div className="cham">
      <section className={longNames ? "pin op dai" : "pin op"} data-pin="hold">
        <div className="stk">
          <h1 className="b" data-fit="58,24,120">
            {bride.name}
          </h1>
          <figure>
            <div>
              <Cover card={card} sizes={WIDE_SIZES} />
            </div>
          </figure>
          <h1 className="g" data-fit="58,24,120">
            {groom.name}
          </h1>
        </div>
      </section>

      <section className="say">
        <h2 {...enter("u")}>Kính mời {inviteName(guestName)}</h2>
        <p className={isLong(card.message) ? "dai" : undefined} data-say>
          <Spoken text={card.message} />
        </p>
      </section>

      <section className="pin two" data-pin="hold" data-free>
        <div className="stk">
          <div className="nb">
            <h2 data-fit="40,24,60">{bride.name}</h2>
            <p>
              <Lineage parents={bride.parents} of="Con gái" role="Cô dâu" />
            </p>
          </div>
          <div className="duo">
            <Circle person={bride} side="b" role="Cô dâu" />
            <Circle person={groom} side="g" role="Chú rể" />
            <em>và</em>
          </div>
          <div className="ng">
            <h2 data-fit="40,24,60">{groom.name}</h2>
            <p>
              <Lineage parents={groom.parents} of="Con trai" role="Chú rể" />
            </p>
          </div>
        </div>
      </section>

      {day && (
        <section className="pin ngay" data-pin="hold" data-late data-free>
          <div className="stk">
            <h2>
              Ngày chúng mình
              <br />
              về chung một nhà
            </h2>
            <div className="dia">
              <p className="th">{day.weekday}</p>
              <p className="so" data-count={day.day}>
                {day.day}
              </p>
              <p className="th">
                tháng {day.month}, {day.year}
              </p>
              <p>{day.lunar}</p>
              {card.daysLeft !== null && <p>{daysLeftText(card)}</p>}
              <Calendar day={day} />
            </div>
          </div>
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
        <section className="pin strip" data-pin="hold">
          <div className="stk">
            <div className="tr" data-strip>
              {card.rows.flatMap((r) =>
                r.photos.map((p) => (
                  <figure key={p.id} className={r.pattern}>
                    <div>
                      <Photo photo={p} sizes={WIDE_SIZES} />
                    </div>
                    {p.caption && <figcaption>{p.caption}</figcaption>}
                  </figure>
                )),
              )}
            </div>
          </div>
        </section>
      )}

      <Wishes wishes={wishes}>
        <h2>
          <Words text="Lời chúc" />
        </h2>
      </Wishes>

      <section className="bye">
        <h2>
          <Words text={seeYou({ card, guestName })} />
        </h2>
        <Actions card={card} />
        <Signature studio={card.studio} />
      </section>
    </div>
  );
}
