import type { CSSProperties } from "react";
import type { EventView, PersonView } from "@wedding/core/client";
import { Actions, AlbumRowView, Cover, daysLeftText, enter, inviteName, isLong, Lineage, Photo, seeYou, Signature, WishList, WIDE_SIZES } from "../kit/parts";
import type { CardProps } from "../kit/types";
import { Clock } from "../kit/clock";
import "./nhung-den.css";

function Person({ person, of, role, right = false }: { person: PersonView; of: string; role: string; right?: boolean }) {
  const from = right ? "r" : "l";
  return (
    <div className={`ai${right ? " p" : ""}${person.photo ? "" : " trong"}`}>
      {person.photo && (
        <figure className="rv">
          <div>
            <Photo photo={person.photo} alt={role} sizes={WIDE_SIZES} />
          </div>
        </figure>
      )}
      <h2 {...enter(from, 0, "but")}>
        <span data-fit="72,34,104">{person.name}</span>
      </h2>
      <p {...enter(from, 1.5, "mo")}>
        <Lineage parents={person.parents} of={of} role={role} />
      </p>
    </div>
  );
}

/** Một lễ trên trục giờ. `at` là vị trí trên trục, từ 0 đến 1: vạch chạy tới đâu thì chấm sáng tới đó. */
function Stop({ event, at, from }: { event: EventView; at: number; from: "l" | "r" }) {
  const [time, ...date] = event.when.split(", ");
  return (
    <div className="le" style={{ "--at": at } as CSSProperties}>
      <div {...enter(from)}>
        {time && <b>{time}</b>}
        {date.length > 0 && <p>{date.join(", ")}</p>}
        <h3>{event.label}</h3>
        <p>{event.venue || "Chưa có địa điểm"}</p>
        {event.address && <p>{event.address}</p>}
        {event.mapUrl && (
          <a className="lk" href={event.mapUrl} target="_blank" rel="noopener noreferrer">
            Xem đường đi
          </a>
        )}
      </div>
    </div>
  );
}

/** Nhung đen, bản 1. Ảnh sáng hiện ra từ nền đen, chữ champagne. */
export function NhungDen({ card, guestName, wishes }: CardProps) {
  const { day, bride, groom, events } = card;
  const left = daysLeftText(card);
  const [bye, when] = seeYou({ card, guestName }).split("\n");
  return (
    <div className="nd">
      <section className="mo-dau">
        <p>Trân trọng kính mời</p>
        <figure className="rv">
          <div>
            <Cover card={card} sizes={WIDE_SIZES} />
          </div>
        </figure>
        <h1>
          <span data-fit="58,24,124">{bride.name}</span>{" "}
          <span data-fit="58,24,124">
            <i>và</i> {groom.name}
          </span>
        </h1>
        {day && (
          <p className="ngay">
            {day.weekday}, {day.day} tháng {day.month}, {day.year}
          </p>
        )}
      </section>

      <section className={isLong(card.message) ? "loi dai" : "loi"}>
        <h2 {...enter("r", 0, "but")}>
          <span data-fit="62,34,104">Thân gửi {inviteName(guestName)}</span>
        </h2>
        <p {...enter("r", 1.5)}>{card.message}</p>
      </section>

      <section className="fam">
        <Person person={bride} of="Con gái" role="Cô dâu" />
        <Person person={groom} of="Con trai" role="Chú rể" right />
      </section>

      {day && (
        <section className="lich">
          <h2 {...enter("r")}>{day.weekday}</h2>
          <p {...enter("r", 1, "so")}>
            <span>Tháng {day.month}</span> <b>{day.day}</b>
          </p>
          <p {...enter("r", 2, "mo")}>{day.lunar}</p>
          {left && <Clock at={card.startsAt} text={left} />}
          {card.calendarUrl && (
            <a className="btn o" href={card.calendarUrl} download="dam-cuoi.ics">
              Lưu vào lịch
            </a>
          )}
        </section>
      )}

      {events.length > 0 && (
        <section className="ct">
          <h2 {...enter("u", 0, "but")}>
            <span data-fit="62,40,104">Ngày chung vui</span>
          </h2>
          <div className={events.length > 1 ? "truc" : "truc mot"} data-pin="pass">
            {events.map((e, i) => (
              <Stop key={i} event={e} at={i / events.length} from={i % 2 ? "r" : "l"} />
            ))}
          </div>
        </section>
      )}

      {card.rows.length > 0 && (
        <section className="alb">
          <h2 {...enter("r", 0, "but")}>Ảnh cưới</h2>
          {card.rows.map((r) => (
            <AlbumRowView key={r.photos[0]!.id} row={r} frame={() => "rv"} sizes={WIDE_SIZES} />
          ))}
        </section>
      )}

      {wishes.length > 0 && (
        <section className="chuc">
          <h2 {...enter("r", 0, "but")}>Lời chúc</h2>
          <WishList wishes={wishes} />
        </section>
      )}

      {/* Nút trả lời phải nằm ở cuối thiệp, nên ảnh kết đứng trước */}
      {card.cover && (
        <section className="cuoi" aria-hidden="true">
          <figure className="rv">
            <div>
              <Photo photo={card.cover} sizes={WIDE_SIZES} />
            </div>
          </figure>
        </section>
      )}

      <section className="ket">
        <h2>
          <span {...enter("u", 0, "but")} data-fit="60,34,96">
            {bye}
          </span>{" "}
          <span {...enter("u", 1.2)} data-fit="40,24,68">
            {when}
          </span>
        </h2>
        <Actions card={card} />
      </section>
      <Signature studio={card.studio} />
    </div>
  );
}
