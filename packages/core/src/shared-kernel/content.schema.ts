import { z } from "zod";

// Nội dung chung cho mọi mẫu thiệp. Không chứa thông tin riêng của mẫu nào.

export const MUSIC = {
  canon: "Canon, piano",
  prelude: "Prelude, piano",
  "nang-som": "Nắng sớm, guitar",
} as const;
export type MusicKey = keyof typeof MUSIC;

export const MAX_PHOTOS = 60;
export const MAX_EVENTS = 3;
export const MAX_GIFTS = 2;
export const MAX_STORY = 6;

/** Các phần của thiệp dựng theo phần. Mẫu cũ không dùng. */
export const SECTIONS = ["hero", "invite", "couple", "story", "gallery", "day", "schedule", "place", "rsvp", "wishes", "gift", "thanks"] as const;
export type SectionId = (typeof SECTIONS)[number];

/** Chữ cho tên và tiêu đề. "auto" là theo mẫu. */
export const HEADING_FONTS = {
  "noto-serif": "Noto Serif Display",
  fraunces: "Fraunces",
  josefin: "Josefin Sans",
  yeseva: "Yeseva One",
  "be-vietnam": "Be Vietnam Pro",
  imperial: "Imperial Script",
  ephesis: "Ephesis",
} as const;
export type HeadingFont = keyof typeof HEADING_FONTS;

const text = (max: number) => z.string().trim().max(max);
const isoDate = z.string().refine((v) => {
  if (v === "") return true;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const d = new Date(`${v}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
}, "Ngày không hợp lệ");
const assetId = z.string().regex(/^[A-Za-z0-9_-]{1,64}$/);

const PersonSchema = z.object({ name: text(80), father: text(80).optional(), mother: text(80).optional() });
const EventSchema = z.object({
  label: text(80),
  date: isoDate,
  time: z.string().regex(/^(([01]\d|2[0-3]):[0-5]\d)?$/),
  venue: text(160),
  address: text(240),
  mapUrl: z.string().trim().max(500).regex(/^(https:\/\/\S+)?$/, "Link bản đồ phải bắt đầu bằng https://").optional(),
});
const unit = z.number().min(0).max(1);
const PhotoSchema = z.object({
  assetId,
  role: z.enum(["cover", "bride", "groom"]).optional(),
  caption: text(60).optional(),
  focus: z.object({ x: unit, y: unit }).optional(),
  fit: z.enum(["cover", "contain"]).optional(),
});
const StorySchema = z.object({ when: text(40), title: text(80), text: text(400), assetId: assetId.optional() });
const section = z.enum(SECTIONS);
const LayoutSchema = z.object({ order: z.array(section).max(SECTIONS.length), hidden: z.array(section).max(SECTIONS.length) });
const LookSchema = z.object({
  /** Kiểu trình bày của từng phần. Kiểu lạ thì dùng kiểu sẵn của mẫu. */
  variants: z.record(section, z.string().max(30)).optional(),
  font: z.enum(["auto", ...(Object.keys(HEADING_FONTS) as [HeadingFont, ...HeadingFont[]])]).optional(),
  motion: z.enum(["auto", "gentle", "none"]).optional(),
  /** false thì bỏ hình trang trí. */
  ornament: z.boolean().optional(),
  /** true thì mọi phần dùng chung một màu nền. */
  plain: z.boolean().optional(),
});
const GiftSchema = z.object({ bank: text(80), number: text(40), holder: text(80), qrAssetId: assetId.optional() });

export const InvitationContentSchema = z
  .object({
    schemaVersion: z.literal(1),
    couple: z.object({ bride: PersonSchema, groom: PersonSchema, weddingDate: isoDate }),
    events: z.array(EventSchema).max(MAX_EVENTS),
    message: text(1000),
    photos: z.array(PhotoSchema).max(MAX_PHOTOS),
    style: z.discriminatedUnion("mode", [
      z.object({ mode: z.literal("photo") }),
      z.object({ mode: z.literal("preset"), id: z.string().max(40) }),
      z.object({ mode: z.literal("custom"), accent: z.string().regex(/^#[0-9a-fA-F]{6}$/) }),
    ]),
    story: z.array(StorySchema).max(MAX_STORY).optional(),
    layout: LayoutSchema.optional(),
    look: LookSchema.optional(),
    gift: z.array(GiftSchema).max(MAX_GIFTS),
    music: z.enum(["auto", "none", ...(Object.keys(MUSIC) as [MusicKey, ...MusicKey[]])]),
    show: z.object({ countdown: z.boolean(), wishes: z.boolean(), studio: z.boolean() }),
  })
  .superRefine((c, ctx) => {
    const ids = c.photos.map((p) => p.assetId);
    if (new Set(ids).size !== ids.length) ctx.addIssue({ code: "custom", path: ["photos"], message: "Một ảnh chỉ dùng một lần" });
    const roles = c.photos.flatMap((p) => (p.role ? [p.role] : []));
    if (new Set(roles).size !== roles.length) ctx.addIssue({ code: "custom", path: ["photos"], message: "Mỗi vai trò chỉ có một ảnh" });
  });

export type InvitationContent = z.infer<typeof InvitationContentSchema>;
export type CardEvent = InvitationContent["events"][number];
export type ContentPhoto = InvitationContent["photos"][number];
export type StoryItem = NonNullable<InvitationContent["story"]>[number];
export type Look = NonNullable<InvitationContent["look"]>;
export type PhotoRole = NonNullable<ContentPhoto["role"]>;

export class ContentError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ContentError";
  }
}

export function parseContent(raw: unknown): InvitationContent {
  const r = InvitationContentSchema.safeParse(raw);
  if (!r.success) {
    const i = r.error.issues[0]!;
    throw new ContentError(`${i.path.join(".")}: ${i.message}`);
  }
  return r.data;
}

export function emptyContent(input: { bride: string; groom: string; weddingDate: string }): InvitationContent {
  return {
    schemaVersion: 1,
    couple: { bride: { name: input.bride }, groom: { name: input.groom }, weddingDate: input.weddingDate },
    events: [{ label: "Lễ thành hôn", date: input.weddingDate, time: "", venue: "", address: "" }],
    message: "Sự hiện diện của bạn là niềm vui lớn của gia đình chúng tôi.",
    photos: [],
    style: { mode: "photo" },
    gift: [],
    music: "auto",
    show: { countdown: false, wishes: true, studio: true },
  };
}

export interface PublishProblem {
  field: string;
  message: string;
}

/** Những chỗ còn thiếu để xuất bản, theo thứ tự trên màn hình tạo thiệp. */
export function publishProblems(c: InvitationContent): PublishProblem[] {
  const out: PublishProblem[] = [];
  const need = (ok: unknown, field: string, message: string) => {
    if (!ok) out.push({ field, message });
  };
  need(c.photos.some((p) => p.role === "cover"), "cover", "Chọn ảnh bìa");
  need(c.couple.bride.name, "couple.bride.name", "Nhập tên cô dâu");
  need(c.couple.groom.name, "couple.groom.name", "Nhập tên chú rể");
  need(c.couple.weddingDate, "couple.weddingDate", "Chọn ngày cưới");
  need(c.events.length, "events", "Thêm một lễ");
  c.events.forEach((e, i) => {
    need(e.label, `events.${i}.label`, "Nhập tên lễ");
    need(e.date, `events.${i}.date`, "Chọn ngày");
    need(e.time, `events.${i}.time`, "Chọn giờ");
    need(e.venue, `events.${i}.venue`, "Nhập địa điểm");
  });
  c.gift.forEach((g, i) => {
    need(g.bank, `gift.${i}.bank`, "Nhập tên ngân hàng");
    need(g.number, `gift.${i}.number`, "Nhập số tài khoản");
    need(g.holder, `gift.${i}.holder`, "Nhập tên chủ tài khoản");
  });
  return out;
}
