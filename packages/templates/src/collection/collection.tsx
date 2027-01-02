import { Fragment, type CSSProperties, type ReactNode } from "react";
import { HEADING_FONTS, type CardView, type HeadingFont, type LookView, type PersonView, type PhotoView, type SectionId } from "@wedding/core/client";
import { Clock } from "../kit/clock";
import { Calendar, daysLeftText, enter, inviteName, Lineage, Photo, Signature, two } from "../kit/parts";
import type { CardProps, ReplyProps } from "../kit/types";
import { ART, Monogram, Postmark, TITLES, type Art } from "./art";
import { InlineReply } from "./reply";
import "./collection.css";
import "./looks-light.css";
import "./looks-strong.css";

// Bộ dựng chung của mười mẫu. Mỗi phần có vài kiểu trình bày; khác biệt về mỹ thuật nằm ở CSS và hình trang trí.

interface Ctx extends CardProps {
  id: string;
  art: Art;
  look: LookView;
  reply: ReplyProps;
  /** Cha mẹ hai bên nằm ở lời mời thay vì ở phần cô dâu chú rể. */
  familyInInvite: boolean;
}

/** Chữ của tên và tiêu đề, tải sớm để tên hai bạn không đổi cỡ trước mắt khách. */
const EARLY: Record<HeadingFont, string[]> = {
  "noto-serif": ["noto-serif-display/300-400-vietnamese", "noto-serif-display/300-400-latin"],
  fraunces: ["fraunces/vietnamese", "fraunces/latin"],
  josefin: ["josefin-sans/vietnamese", "josefin-sans/latin"],
  yeseva: ["yeseva-one/vietnamese", "yeseva-one/latin"],
  "be-vietnam": ["be-vietnam-pro/500-vietnamese", "be-vietnam-pro/500-latin"],
  imperial: ["imperial-script/vietnamese", "imperial-script/latin"],
  ephesis: ["ephesis/vietnamese", "ephesis/latin"],
};

const HALF = "(max-width: 899px) 100vw, 560px";
const SMALL = "(max-width: 899px) 60vw, 400px";
/** Ảnh bìa nằm trong khung cố định chứ không trải theo màn hình. */
const FRAMED = ["portrait", "ornament", "arch", "wreath", "gate"];
/** Ảnh ngang phủ kín khung đứng thì phần hiện ra là một mảnh của ảnh, nên phải tải bản rộng hơn khung. */
const coverSizes = (v: string, p: PhotoView) => {
  const k = Math.max(1, p.width / p.height / 0.75);
  return FRAMED.includes(v) ? `(max-width: 899px) ${Math.round(288 * k)}px, ${Math.round(460 * k)}px` : "(max-width: 899px) 100vw, 900px";
};

function Box({ id, v, ctx, title, children }: { id: Exclude<SectionId, "hero">; v: string; ctx: Ctx; title?: string; children: ReactNode }) {
  return (
    <section id={`s-${id}`} className={`s s-${id} v-${v}`}>
      {ctx.look.ornament && ctx.art.at?.[id]}
      <div className="khung">
        <header {...enter("u", 0, "dau-muc")}>
          {ctx.look.ornament && ctx.art.divider}
          <h2>{title ?? ctx.art.titles[id] ?? TITLES[id]}</h2>
        </header>
        {children}
      </div>
    </section>
  );
}

/** Khung theo đúng tỉ lệ ảnh nên không cắt mất phần nào. */
function Shot({ photo, i, sizes = HALF }: { photo: PhotoView; i: number; sizes?: string }) {
  const ratio = photo.width / photo.height;
  return (
    <figure className={`anh rv ${ratio >= 1.15 ? "ngang" : "doc"}`} style={{ "--r": ratio.toFixed(3), "--i": i } as CSSProperties}>
      <div>
        <Photo photo={photo} sizes={sizes} />
      </div>
      {photo.caption && <figcaption>{photo.caption}</figcaption>}
    </figure>
  );
}

const longest = (...names: string[]) => Math.max(6, Math.min(17, Math.max(...names.map((n) => n.length))));

function Hero({ v, ctx }: { v: string; ctx: Ctx }) {
  const { card, art, look, id } = ctx;
  const { bride, groom, day, cover } = card;
  // Ảnh bìa đứng không phủ được màn hình ngang, nên bản rộng của tựa phim dùng ảnh ngang đầu tiên trong album
  const wide = card.rows.flatMap((r) => r.photos).find((p) => p.width / p.height >= 1.15);
  const shown = new Set(look.sections.map((s) => s.id));
  return (
    <section className={`s-hero v-${v}`}>
      {v === "ornament" && look.ornament && (
        <div className="phong-bi" aria-hidden="true">
          <i />
          <i />
        </div>
      )}
      {look.ornament && art.hero}
      <div className="khung">
        {v === "newspaper" && (
          <div className="mang-set">
            <b>Tin Cưới</b>
            <p>
              <span>Số đặc biệt</span>
              {day && <span>{`${day.weekday}, ${day.day}/${day.month}/${day.year}`}</span>}
              <span>Phát hành một lần</span>
            </p>
          </div>
        )}
        {v === "portrait" && look.ornament && <Monogram bride={bride.name} groom={groom.name} />}
        {v === "ornament" && look.ornament && <div className="hy">{ctx.art.at?.thanks}</div>}
        {v === "wreath" ? (
          <svg className="kick cong" viewBox="0 0 320 84" role="img" aria-label={art.kicker}>
            <path id="vong-chu" d="M14 80Q160 -22 306 80" fill="none" />
            <text textAnchor="middle">
              <textPath href="#vong-chu" startOffset="50%">
                {art.kicker}
              </textPath>
            </text>
          </svg>
        ) : (
          <p className="kick">{art.kicker}</p>
        )}
        {v === "film" && wide && (
          <figure className="bia rong" aria-hidden="true">
            <div>
              <Photo photo={wide} sizes="100vw" />
            </div>
          </figure>
        )}
        <figure className={wide && v === "film" ? "bia hep" : "bia"}>
          <div>{cover ? <Photo photo={cover} alt="Cô dâu và chú rể" first sizes={coverSizes(v, cover)} /> : <div className="nocover">Chưa có ảnh bìa</div>}</div>
        </figure>
        <h1 style={{ "--n": longest(bride.name, groom.name) } as CSSProperties}>
          <span>{bride.name}</span> <i>và</i> <span>{groom.name}</span>
        </h1>
        {day && (
          <p className="h-ngay">
            <span>{day.weekday}</span>{" "}
            <b>
              {two(day.day)}.{two(day.month)}.{day.year}
            </b>
          </p>
        )}
        {(shown.has("rsvp") || (shown.has("place") && card.events.length > 0)) && (
          <nav className="nhanh" aria-label="Đi nhanh">
            {shown.has("rsvp") && <a href="#s-rsvp">Trả lời thiệp</a>}
            {shown.has("place") && card.events.length > 0 && <a href="#s-place">Xem địa điểm</a>}
          </nav>
        )}
      </div>
      {id === "love-gazette" && look.ornament && day && <Postmark text={`${two(day.day)}.${two(day.month)}`} />}
    </section>
  );
}

const sidesOf = (card: CardView): [PersonView, string, string, string][] => [
  [card.bride, "Con gái", "Cô dâu", "Nhà gái"],
  [card.groom, "Con trai", "Chú rể", "Nhà trai"],
];

function Invite({ v, ctx }: { v: string; ctx: Ctx }) {
  const { card, guestName, familyInInvite } = ctx;
  return (
    <Box id="invite" v={v} ctx={ctx}>
      <div className="loi">
        {familyInInvite && (
          <div className="hai-ho">
            {sidesOf(card).map(([p, , role, side], i) => (
              <div key={side} {...enter(i ? "r" : "l")}>
                <h3>{side}</h3>
                {p.parents.map((x) => (
                  <p key={x}>{x}</p>
                ))}
                <p className="con-nha">
                  {role} <b>{p.name}</b>
                </p>
              </div>
            ))}
          </div>
        )}
        <p {...enter("u", 1, "khach")}>{guestName ? inviteName(guestName) : "Bạn và gia đình"}</p>
        <p {...enter("u", 2, "msg")}>{card.message}</p>
      </div>
    </Box>
  );
}

function Couple({ v, ctx }: { v: string; ctx: Ctx }) {
  return (
    <Box id="couple" v={v} ctx={ctx}>
      <div className="doi">
        {sidesOf(ctx.card).map(([p, of, role], i) => (
          <div key={role} className={p.photo ? "nguoi" : "nguoi trong"}>
            {p.photo && (
              <figure className="rv">
                <div>
                  <Photo photo={p.photo} alt={role} sizes={HALF} />
                </div>
              </figure>
            )}
            <div {...enter(i ? "r" : "l", 1)}>
              <h3 style={{ "--n": longest(p.name) } as CSSProperties}>{p.name}</h3>
              <p>{ctx.familyInInvite ? role : <Lineage parents={p.parents} of={of} role={role} />}</p>
            </div>
          </div>
        ))}
      </div>
    </Box>
  );
}

function Story({ v, ctx }: { v: string; ctx: Ctx }) {
  return (
    <Box id="story" v={v} ctx={ctx}>
      <ol className="moc" data-pin="pass">
        {ctx.card.story.map((s, i) => (
          <li key={i} className={s.photo ? undefined : "trong"}>
            {s.photo && <Shot photo={s.photo} i={i} sizes={SMALL} />}
            <div {...enter("u")}>
              {s.when && <p className="khi">{s.when}</p>}
              {s.title && <h3>{s.title}</h3>}
              {s.text && <p>{s.text}</p>}
            </div>
          </li>
        ))}
      </ol>
    </Box>
  );
}

function Gallery({ v, ctx }: { v: string; ctx: Ctx }) {
  const photos = ctx.card.rows.flatMap((r) => r.photos);
  const film = v === "film";
  return (
    <Box id="gallery" v={v} ctx={ctx}>
      <div className={`kho-anh row n${Math.min(photos.length, 4)}`} {...(film ? { tabIndex: 0, role: "group", "aria-label": "Dải ảnh, kéo ngang để xem thêm" } : {})}>
        {photos.map((p, i) => (
          <Shot key={p.id} photo={p} i={i} />
        ))}
      </div>
    </Box>
  );
}

function Day({ v, ctx }: { v: string; ctx: Ctx }) {
  const day = ctx.card.day!;
  const left = daysLeftText(ctx.card);
  return (
    <Box id="day" v={v} ctx={ctx}>
      <div className="ngay-cuoi">
        <p {...enter("u", 1, "d-ngay")}>
          <span>{day.weekday}</span> <b>{two(day.day)}</b> <span>Tháng {day.month}</span> <small>{day.year}</small>
        </p>
        {v === "calendar" && <Calendar day={day} />}
        <p {...enter("u", 2, "am")}>{day.lunar}</p>
        {left && <Clock at={ctx.card.startsAt} text={left} />}
      </div>
    </Box>
  );
}

function Schedule({ v, ctx }: { v: string; ctx: Ctx }) {
  return (
    <Box id="schedule" v={v} ctx={ctx}>
      <ol className="le-ds" data-pin="pass">
        {ctx.card.events.map((e, i) => {
          const [time, ...date] = e.when.split(", ");
          return (
            <li key={i} {...enter("u", i)}>
              <p className="gio">{time || "Chưa có giờ"}</p>
              <div>
                <h3>{e.label}</h3>
                {date.length > 0 && <p>{date.join(", ")}</p>}
                <p>{e.venue}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </Box>
  );
}

function Place({ v, ctx }: { v: string; ctx: Ctx }) {
  const { events } = ctx.card;
  const places = events.filter((e, i) => events.findIndex((x) => x.venue === e.venue && x.address === e.address) === i);
  return (
    <Box id="place" v={v} ctx={ctx}>
      <ul className="noi">
        {places.map((e, i) => (
          <li key={i} {...enter("u", i)}>
            {places.length > 1 && <p className="khi">{events.filter((x) => x.venue === e.venue && x.address === e.address).map((x) => x.label).join(", ")}</p>}
            <h3>{e.venue || "Chưa có địa điểm"}</h3>
            {e.address && <p>{e.address}</p>}
            {e.mapUrl && (
              <a className="lk" href={e.mapUrl} target="_blank" rel="noopener noreferrer">
                Xem đường đi
              </a>
            )}
          </li>
        ))}
      </ul>
    </Box>
  );
}

function Thanks({ v, ctx }: { v: string; ctx: Ctx }) {
  const { card, look, guestName, id } = ctx;
  const { bride, groom, day, cover, studio } = card;
  return (
    <Box id="thanks" v={v} ctx={ctx}>
      {v === "photo" && cover && (
        <figure className="ket rv" aria-hidden="true">
          <div>
            <Photo photo={cover} sizes={HALF} />
          </div>
        </figure>
      )}
      {v === "credits" && (
        <dl className="vai">
          {sidesOf(card).flatMap(([p, , role, side]) => [[role, p.name], ...(p.parents.length ? [[side, p.parents.join(", ")]] : [])]).map(([k, x]) => (
            <div key={k} {...enter("u")}>
              <dt>{k}</dt>
              <dd>{x}</dd>
            </div>
          ))}
          <div {...enter("u")}>
            <dt>Khách mời danh dự</dt>
            <dd>{guestName ?? "Bạn"}</dd>
          </div>
        </dl>
      )}
      <p {...enter("u", 1, "hen")}>
        Hẹn gặp {inviteName(guestName)} {day ? `ngày ${day.day} tháng ${day.month}` : "trong ngày cưới"}.
      </p>
      {id === "eternal-champagne" && look.ornament && <Monogram bride={bride.name} groom={groom.name} />}
      <p {...enter("u", 2, "ky-ten")} style={{ "--n": longest(bride.name, groom.name) } as CSSProperties}>
        <span>{bride.name}</span> <i>và</i> <span>{groom.name}</span>
      </p>
      <Signature studio={studio} />
    </Box>
  );
}

const DRAW: Record<SectionId, (v: string, ctx: Ctx) => ReactNode> = {
  hero: (v, ctx) => <Hero v={v} ctx={ctx} />,
  invite: (v, ctx) => <Invite v={v} ctx={ctx} />,
  couple: (v, ctx) => <Couple v={v} ctx={ctx} />,
  story: (v, ctx) => ctx.card.story.length > 0 && <Story v={v} ctx={ctx} />,
  gallery: (v, ctx) => ctx.card.rows.length > 0 && <Gallery v={v} ctx={ctx} />,
  day: (v, ctx) => ctx.card.day && <Day v={v} ctx={ctx} />,
  schedule: (v, ctx) => ctx.card.events.length > 0 && <Schedule v={v} ctx={ctx} />,
  place: (v, ctx) => ctx.card.events.length > 0 && <Place v={v} ctx={ctx} />,
  rsvp: (v, ctx) => (
    <Box id="rsvp" v={v} ctx={ctx}>
      <div {...enter("u", 1, "bieu-mau")}>
        <InlineReply {...ctx.reply} />
      </div>
    </Box>
  ),
  wishes: (v, ctx) =>
    ctx.wishes.length > 0 && (
      <Box id="wishes" v={v} ctx={ctx}>
        <ul className="chuc">
          {ctx.wishes.map((w, i) => (
            <li key={i} {...enter("u", i % 3)}>
              <q>{w.text}</q>
              <b>{w.name}</b>
            </li>
          ))}
        </ul>
      </Box>
    ),
  gift: (v, ctx) =>
    ctx.card.hasGift && (
      <Box id="gift" v={v} ctx={ctx}>
        <div {...enter("u", 1, "mung")}>
          <p>Ở xa không đến được, bạn có thể gửi lời mừng qua tài khoản của hai bên.</p>
          <button type="button" className="btn o" data-open="gift">
            Gửi mừng cưới
          </button>
        </div>
      </Box>
    ),
  thanks: (v, ctx) => <Thanks v={v} ctx={ctx} />,
};

export function Collection({ id, card, look, wishes, reply }: { id: string; look: LookView; reply: ReplyProps } & Omit<CardProps, "guestName">) {
  const { theme } = look;
  const has = (s: SectionId) => look.sections.some((x) => x.id === s);
  const ctx: Ctx = {
    id,
    art: ART[id]!,
    card,
    look,
    wishes,
    reply,
    guestName: reply.guestName,
    familyInInvite: !has("couple") || look.sections.some((s) => s.id === "invite" && s.variant === "family"),
  };
  const style = {
    "--bg": theme.bg, "--sf": theme.surface, "--pr": theme.primary, "--se": theme.secondary, "--ac": theme.accent, "--tx": theme.text, "--st": theme.strong,
    "--fd": `"${HEADING_FONTS[look.font]}"`,
  } as CSSProperties;
  const longName = Math.max(card.bride.name.length, card.groom.name.length) > 13;
  const flags = [longName && "ten-dai", theme.dark && "toi-mau", look.plain && "mot-nen", look.motion !== "auto" && `m-${look.motion}`].filter(Boolean).join(" ");
  return (
    <div className={`bst ${id} ${flags}`.trim()} style={style}>
      {EARLY[look.font].map((f) => (
        <link key={f} rel="preload" as="font" type="font/woff2" crossOrigin="anonymous" href={`/fonts/${f}.woff2`} />
      ))}
      {look.sections.map((s) => (
        <Fragment key={s.id}>{DRAW[s.id](s.variant, ctx)}</Fragment>
      ))}
    </div>
  );
}
