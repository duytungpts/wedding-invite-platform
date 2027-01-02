import { getMusicTrack, toDateTimeInputValue } from "@wedding/core";
import { GiftQrSection } from "./gift-qr";
import { CountdownSection } from "./motion";
import { RsvpForm } from "./rsvp-form";
import { Story, WishWall } from "./sections";
import { RedVowMusic } from "./red-vow-music";
import type { InvitationViewProps, ViewEvent } from "./types";
import "./red-vow.css";

function Ceremony({ event }: { event: ViewEvent }) {
  const local = toDateTimeInputValue(event.datetime);
  const year = Number(local.slice(0, 4));
  const month = Number(local.slice(5, 7));
  const day = Number(local.slice(8, 10));
  const offset = (new Date(Date.UTC(year, month - 1, 1)).getUTCDay() + 6) % 7;
  const days = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const weekday = event.datetime.toLocaleDateString("vi-VN", { weekday: "long", timeZone: "Asia/Ho_Chi_Minh" });
  const address = encodeURIComponent(event.location);

  return (
    <div className="rv-ceremony">
      <h3>{event.label}</h3>
      <time dateTime={event.datetime.toISOString()}>
        {local.slice(11)}
        <span>{weekday}<b>{day}</b>Tháng {month}</span>
        {year}
      </time>
      <div className="rv-calendar">
        <p>Tháng {month} · {year}</p>
        <div>
          {["T2", "T3", "T4", "T5", "T6", "T7", "CN"].map((label) => <b key={label}>{label}</b>)}
          {Array.from({ length: days }, (_, i) => (
            <span key={i} style={i === 0 ? { gridColumnStart: offset + 1 } : undefined}>
              {i + 1 === day ? <mark>{day}</mark> : i + 1}
            </span>
          ))}
        </div>
      </div>
      <h3>Địa điểm tổ chức</h3>
      <p>{event.location}</p>
      <iframe
        title={`Bản đồ ${event.label}`}
        src={`https://maps.google.com/maps?q=${address}&output=embed`}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
      />
      <a href={`https://www.google.com/maps/search/?api=1&query=${address}`} target="_blank" rel="noopener noreferrer">
        Xem đường đi ↗
      </a>
    </div>
  );
}

export function RedVowTemplate({ config, events, guestName, guestToken, slug, canRespond, showBanner, wishWall }: InvitationViewProps) {
  const { sections } = config;
  const hero = sections.find((s) => s.kind === "hero");
  const couple = sections.find((s) => s.kind === "couple-info");
  const countdown = sections.find((s) => s.kind === "countdown");
  const schedule = sections.find((s) => s.kind === "events");
  const story = sections.find((s) => s.kind === "story");
  const gift = sections.find((s) => s.kind === "gift-qr");
  const rsvp = sections.find((s) => s.kind === "rsvp");
  const wishes = sections.find((s) => s.kind === "wishes");
  const images = sections.find((s) => s.kind === "gallery")?.images ?? [];
  const photos = couple && images.length >= 2 ? images.slice(2) : images;
  const track = getMusicTrack(config.musicKey);
  const first = events[0]?.datetime;
  const title = hero?.title || [couple?.groomName, couple?.brideName].filter(Boolean).join(" & ");

  return (
    <main className="red-vow">
      {showBanner && <p>Gia hạn dịch vụ để tiếp tục quản lý thiệp.</p>}
      {track && <RedVowMusic track={track} />}
      <div className="rv-layout">
        <header className="rv-cover">
          <div className="rv-date">
            <span>Save the Date</span>
            {first && <time dateTime={first.toISOString()}>{toDateTimeInputValue(first).slice(0, 10).split("-").reverse().join(" · ")}</time>}
          </div>
          <h1>{title}</h1>
          {hero && (
            <div className="rv-photo">
              <img src={hero.coverImage} alt={title} fetchPriority="high" />
              <span className="rv-seal" aria-hidden="true">囍</span>
            </div>
          )}
        </header>
        <div className="rv-paper">
          <div className="rv-cap">Wedding Invitation</div>
          <section className="rv-ticket">
            {couple && (
              <div className="rv-couple">
                {[
                  { side: "Nhà trai", parents: couple.groomParents, name: couple.groomName },
                  { side: "Nhà gái", parents: couple.brideParents, name: couple.brideName },
                ].map(({ side, parents, name }, i) => (
                  <div key={side}>
                    <b>{side}</b>
                    <p>{parents}</p>
                    {images.length >= 2 && <img src={images[i]} alt={name} />}
                    <span>{name}</span>
                  </div>
                ))}
              </div>
            )}
            {countdown && first && <CountdownSection heading={countdown.heading} target={first} initialNow={Date.now()} />}
          </section>
          <section className="rv-ticket">
            <h2>{hero?.subtitle || "Trân trọng kính mời"}</h2>
            {guestName && <strong className="rv-guest">{guestName}</strong>}
            {couple?.intro && <p>{couple.intro}</p>}
            {photos.length >= 3 && (
              <div className="rv-triptych" aria-hidden="true">
                {photos.slice(0, 3).map((src, i) => <img key={i} src={src} alt="" loading="lazy" />)}
              </div>
            )}
            {schedule && events.length > 0 && <h2>{schedule.heading}</h2>}
            {schedule && events.map((event, i) => <Ceremony key={i} event={event} />)}
          </section>
          {gift && <div className="rv-ticket"><GiftQrSection section={gift} /></div>}
          {rsvp && canRespond && (
            <div className="rv-ticket rv-reply">
              <span className="rv-seal" aria-hidden="true">囍</span>
              <RsvpForm heading={rsvp.heading} slug={slug} guestToken={guestToken} partySizeLabel="Số người tham dự" />
            </div>
          )}
          {wishes && wishWall.length > 0 && (
            <div className="rv-ticket"><WishWall heading={wishes.heading} wishes={wishWall} /></div>
          )}
          {story && <Story section={story} />}
          {photos.length > 1 && (
            <section className="rv-album">
              <h2>{title}</h2>
              <div>
                {photos.slice(0, -1).map((src, i) => (
                  <a key={i} href={src} target="_blank" rel="noopener noreferrer">
                    <img src={src} alt={`Ảnh cưới ${i + 1}`} loading="lazy" />
                  </a>
                ))}
              </div>
            </section>
          )}
          <footer>
            {photos.length > 0 && <img src={photos.at(-1)} alt={title} loading="lazy" />}
            <span>Thank You!</span>
          </footer>
        </div>
      </div>
    </main>
  );
}
