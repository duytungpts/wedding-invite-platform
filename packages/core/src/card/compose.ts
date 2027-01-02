import type { ContentPhoto, HeadingFont, InvitationContent } from "../shared-kernel/content.schema";
import { arrangeAlbum, defaultFocus, type AlbumRow, type Focus } from "./album";
import { daysUntil, describeDay, eventInstant, timeText, type DayView } from "./calendar";
import { accentTones, NEUTRAL, type Tones } from "./color";
import type { Theme } from "./collection";
import { calendarFile } from "./ics";
import { arrangeSections, type SectionView } from "./sections";
import type { TemplateManifest } from "./templates";

export interface PhotoAsset {
  id: string;
  width: number;
  height: number;
  variants: { width: number; url: string }[];
  palette: Tones | null;
}

export interface PhotoView {
  id: string;
  src: string;
  srcSet: string;
  width: number;
  height: number;
  caption: string;
  focus: Focus;
  whole: boolean;
}

export interface PersonView {
  name: string;
  parents: string[];
  photo: PhotoView | null;
}

export interface EventView {
  label: string;
  when: string;
  venue: string;
  address: string;
  mapUrl: string | null;
}

export interface StoryView {
  when: string;
  title: string;
  text: string;
  photo: PhotoView | null;
}

/** Cách trình bày của thiệp dựng theo phần. */
export interface LookView {
  theme: Theme;
  font: HeadingFont;
  motion: "auto" | "gentle" | "none";
  ornament: boolean;
  plain: boolean;
  sections: SectionView[];
}

/** Dữ liệu duy nhất mà mẫu thiệp nhận được. */
export interface CardView {
  colors: Tones;
  bride: PersonView;
  groom: PersonView;
  message: string;
  day: DayView | null;
  daysLeft: number | null;
  /** Giờ của lễ sớm nhất trong ngày cưới, để đếm ngược. */
  startsAt: string | null;
  /** Nơi tải tệp lịch. */
  calendarUrl: string | null;
  events: EventView[];
  cover: PhotoView | null;
  rows: AlbumRow<PhotoView>[];
  /** Mã ảnh vượt mức của mẫu, chưa hiện trên thiệp. */
  overflow: string[];
  music: string | null;
  hasGift: boolean;
  showWishes: boolean;
  studio: { name: string; url: string } | null;
  story: StoryView[];
  /** Chỉ có ở mẫu dựng theo phần. */
  look: LookView | null;
}

function photoView(p: ContentPhoto, a: PhotoAsset): PhotoView {
  const large = a.variants[a.variants.length - 1]!;
  return {
    id: a.id,
    src: large.url,
    srcSet: a.variants.map((v) => `${v.url} ${v.width}w`).join(", "),
    width: a.width,
    height: a.height,
    caption: p.caption ?? "",
    focus: p.focus ?? defaultFocus(a),
    whole: p.fit === "contain",
  };
}

export function cardColors(
  content: InvitationContent,
  assets: ReadonlyMap<string, Pick<PhotoAsset, "palette">>,
  template: TemplateManifest,
): Tones {
  if (template.colors) return template.colors;
  const { style } = content;
  if (style.mode === "custom") return accentTones(style.accent);
  if (style.mode === "preset") {
    const preset = template.presets.find((p) => p.id === style.id);
    if (preset) return preset.colors;
  }
  if (template.design) {
    const { strong, bg, surface } = template.design.theme;
    return { dark: strong, light: bg, mid: surface };
  }
  const cover = content.photos.find((p) => p.role === "cover");
  return (cover && assets.get(cover.assetId)?.palette) ?? NEUTRAL;
}

/** Màu studio tự chọn thay màu nhấn của mẫu, giữ nguyên nền và chữ. */
function lookView(content: InvitationContent, template: TemplateManifest, colors: Tones): LookView | null {
  if (!template.design) return null;
  const { theme, font, sections } = template.design;
  const { look = {}, style } = content;
  const own = theme.dark ? colors.mid : colors.dark;
  return {
    theme: style.mode === "photo" ? theme : { ...theme, primary: own, secondary: own, accent: own, strong: colors.dark },
    font: look.font && look.font !== "auto" ? look.font : font,
    motion: look.motion ?? "auto",
    ornament: look.ornament ?? true,
    plain: look.plain ?? false,
    sections: arrangeSections(content, sections).filter((s) => !s.hidden).map(({ id, variant }) => ({ id, variant })),
  };
}

export function composeCard(
  content: InvitationContent,
  assets: ReadonlyMap<string, PhotoAsset>,
  template: TemplateManifest,
  ctx: { now: Date; studio: { name: string; url: string } | null },
): CardView {
  const usable = content.photos.filter((p) => assets.has(p.assetId));
  const view = (p: ContentPhoto) => photoView(p, assets.get(p.assetId)!);
  const byRole = (role: ContentPhoto["role"]) => {
    const p = usable.find((x) => x.role === role);
    return p ? view(p) : null;
  };
  const album = usable.filter((p) => !p.role).map(view);
  const { bride, groom, weddingDate } = content.couple;
  const parents = (p: typeof bride) => [p.father && `Ông ${p.father}`, p.mother && `Bà ${p.mother}`].filter((x): x is string => !!x);
  const left = weddingDate && content.show.countdown ? daysUntil(weddingDate, ctx.now) : null;

  const starts = content.events.filter((e) => e.date === weddingDate).flatMap((e) => eventInstant(e)?.toISOString() ?? []).sort();
  const ics = calendarFile(content, ctx.now);

  const colors = cardColors(content, assets, template);

  return {
    colors,
    bride: { name: bride.name || "Cô dâu", parents: parents(bride), photo: byRole("bride") },
    groom: { name: groom.name || "Chú rể", parents: parents(groom), photo: byRole("groom") },
    message: content.message,
    day: weddingDate ? describeDay(weddingDate) : null,
    daysLeft: left !== null && left >= 0 ? left : null,
    startsAt: starts[0] ?? null,
    calendarUrl: ics && `data:text/calendar;charset=utf-8,${encodeURIComponent(ics)}`,
    events: content.events
      .filter((e) => e.label || e.venue)
      .map((e) => {
        const other = e.date && e.date !== weddingDate ? `${describeDay(e.date).weekday}, ${e.date.split("-").reverse().join("/")}` : "";
        const place = [e.venue, e.address].filter(Boolean).join(", ");
        return {
          label: e.label,
          when: [timeText(e.time), other].filter(Boolean).join(", "),
          venue: e.venue,
          address: e.address,
          mapUrl: e.mapUrl || (place ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}` : null),
        };
      }),
    cover: byRole("cover"),
    rows: arrangeAlbum(album.slice(0, template.album.max), template.album.patterns),
    overflow: album.slice(template.album.max).map((p) => p.id),
    music: content.music === "none" ? null : `/music/${content.music === "auto" ? template.music : content.music}.mp3`,
    hasGift: content.gift.length > 0,
    showWishes: content.show.wishes,
    studio: content.show.studio ? ctx.studio : null,
    story: (content.story ?? [])
      .filter((s) => s.title || s.text)
      .map(({ assetId, ...s }) => {
        const p = usable.find((x) => x.assetId === assetId);
        return { ...s, photo: p ? view(p) : null };
      }),
    look: lookView(content, template, colors),
  };
}
