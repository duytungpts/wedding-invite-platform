import { existsSync, readdirSync, readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { composeCard, emptyContent, TEMPLATES, templateKey, type InvitationContent, type PhotoAsset } from "@wedding/core/client";
import { hasDesign, InvitationCard } from "./index";

const DAY = "2027-11-20";
const LONG = "Nguyễn Hoàng Phương Thảo Nguyên";
const text = (n: number) => "Sự hiện diện của bạn là niềm vui lớn nhất của chúng mình. ".repeat(n).trim();

const album = (n: number) => Array.from({ length: n }, (_, i) => ({ assetId: `a${i}` }));
const full = (): InvitationContent => ({
  ...emptyContent({ bride: "Thu Hà", groom: "Đức Minh", weddingDate: DAY }),
  couple: {
    weddingDate: DAY,
    bride: { name: "Thu Hà", father: "Nguyễn Văn An", mother: "Trần Thị Bình" },
    groom: { name: "Đức Minh", father: "Lê Quang Dũng", mother: "Phạm Thu Lan" },
  },
  message: "Mời bạn đến chung vui.",
  events: [{ label: "Lễ thành hôn", date: DAY, time: "11:00", venue: "Nhà hàng Hoa Sen", address: "25 Trần Phú, Hải Phòng" }],
  photos: [{ assetId: "bia", role: "cover" }, { assetId: "dau", role: "bride" }, { assetId: "re", role: "groom" }, ...album(5)],
  gift: [{ bank: "Ngân hàng mẫu", number: "0000000000", holder: "NGUYEN THU HA" }],
  show: { countdown: true, wishes: true, studio: true },
});
const edit = (f: (c: InvitationContent) => void) => () => {
  const c = full();
  f(c);
  return c;
};

const CASES: [string, () => InvitationContent][] = [
  ["đủ thông tin", full],
  ["tên rất dài", edit((c) => ((c.couple.bride.name = LONG), (c.couple.groom.name = `${LONG} Anh`)))],
  ["không ảnh", edit((c) => (c.photos = []))],
  ["chỉ ảnh bìa", edit((c) => (c.photos = [{ assetId: "bia", role: "cover" }]))],
  ["không ảnh cô dâu chú rể", edit((c) => (c.photos = [{ assetId: "bia", role: "cover" }, ...album(3)]))],
  ["thiếu ngày cưới", edit((c) => ((c.couple.weddingDate = ""), (c.events = [])))],
  ["lời mời dài", edit((c) => (c.message = text(6)))],
  ["nhiều ảnh quá mức", edit((c) => (c.photos = [{ assetId: "bia", role: "cover" }, ...album(30)]))],
  ["nhiều lễ", edit((c) => (c.events = ["Lễ vu quy", "Lễ thành hôn", "Tiệc cưới"].map((label) => ({ ...c.events[0]!, label }))))],
];

const assets = new Map(
  ["bia", "dau", "re", ...Array.from({ length: 30 }, (_, i) => `a${i}`)].map((id, i): [string, PhotoAsset] => {
    const wide = id.startsWith("a") && i % 3 === 0;
    return [id, { id, width: wide ? 1200 : 900, height: wide ? 900 : 1200, palette: null, variants: [{ width: 900, url: `/x/${id}.webp` }] }];
  }),
);
const WISHES = [{ name: "Mai Anh", text: "Trăm năm hạnh phúc" }, { name: "Bác Hùng", text: text(8) }];

const plain = (html: string) => html.replace(/<(script|style)[\s\S]*?<\/\1>/g, "").replace(/<[^>]+>/g, " ").replace(/&nbsp;|\u00a0/g, " ").replace(/\s+/g, " ");

it("mỗi mẫu trong danh mục đều có giao diện", () => {
  expect(TEMPLATES).toHaveLength(17);
  expect(TEMPLATES.map(templateKey).filter((k) => !hasDesign(k))).toEqual([]);
});

it("bộ chữ nào cũng có tệp và giấy phép", () => {
  const root = new URL("../../../apps/web/public", import.meta.url);
  const urls = [...readFileSync(new URL("./kit/fonts.css", import.meta.url), "utf8").matchAll(/url\(([^)]+)\)/g)].map((m) => m[1]!);
  expect(urls).toHaveLength(18);
  const missing = urls.flatMap((u) => [u, u.replace(/[^/]+$/, "OFL.txt")]).filter((u) => !existsSync(new URL(root.href + u)));
  expect(missing).toEqual([]);
});

/** Lớp gốc của từng mẫu. CSS mọi mẫu nằm chung một trang, trùng tên là màu mẫu này tràn sang mẫu kia. */
const ROOTS = { "khoi-mau": "k", "mot-net": "n", "song-hanh": "sh", "thu-son": "ts", "xep-lop": "xl", cham: "cham", "nhung-den": "nd" } as Record<string, string>;

describe.each(TEMPLATES.map((t) => [t.name, t] as const))("%s", (_, t) => {
  it("chỉ thiệp hẹp có nền ảnh bìa ở hai bên", () => {
    const html = renderToStaticMarkup(
      <InvitationCard templateKey={templateKey(t)} version="1" card={composeCard(full(), assets, t, { now: new Date("2027-01-02T00:00:00Z"), studio: null })} mode="sample" slug="" guestName={null} guestKey={null} previous={null} open={false} wishes={[]} />,
    );
    expect(html.includes('class="ria"')).toBe(!t.design);
    expect(html.includes('class="thiep rong-may"')).toBe(["mot-net", "song-hanh", "cham", "nhung-den"].includes(t.id));
    if (!t.design) expect(html).toContain("--bia:url(&quot;/x/bia.webp&quot;)");
  });

  it("không dùng tên lớp gốc của mẫu khác", () => {
    const html = renderToStaticMarkup(
      <InvitationCard templateKey={templateKey(t)} version="1" card={composeCard(full(), assets, t, { now: new Date("2027-01-02T00:00:00Z"), studio: { name: "Studio", url: "/" } })} mode="sample" slug="" guestName={null} guestKey={null} previous={null} open={false} wishes={WISHES} />,
    );
    const used = new Set([...html.matchAll(/class="([^"]*)"/g)].flatMap((m) => m[1]!.split(" ")));
    const own = ROOTS[t.id] ?? "bst";
    expect(used).toContain(own);
    expect([...Object.values(ROOTS), "bst"].filter((c) => c !== own && used.has(c))).toEqual([]);
  });

  it("tắt tên studio thì không có nút nhờ làm thiệp", () => {
    const html = (studio: boolean) => {
      const content = CASES[0]![1]();
      content.show.studio = studio;
      const card = composeCard(content, assets, t, { now: new Date("2027-11-10T03:00:00Z"), studio: { name: "An Nhiên", url: "/" } });
      return renderToStaticMarkup(
        <InvitationCard templateKey={templateKey(t)} version="1" card={card} wishes={[]} mode="guest" slug="x" guestName={null} guestKey={null} previous={null} open />,
      );
    };
    expect(html(true)).toContain("Nhờ studio làm thiệp cho tôi");
    expect(html(false)).not.toMatch(/Nhờ studio|data-open="lead"|An Nhiên/);
  });

  it.each(CASES)("dựng được khi %s", (_, make) => {
    const content = make();
    const card = composeCard(content, assets, t, { now: new Date("2027-11-10T03:00:00Z"), studio: { name: "An Nhiên", url: "/" } });
    const html = renderToStaticMarkup(
      <InvitationCard templateKey={templateKey(t)} version="1" card={card} wishes={WISHES} mode="guest" slug="x" guestName="Mai Anh" guestKey={null} previous={null} open />,
    );
    const words = plain(html);
    for (const x of [content.couple.bride.name, content.couple.groom.name, "Mai Anh", "Trăm năm hạnh phúc", "Xác nhận tham dự", "Gửi mừng cưới", "An Nhiên"]) expect(words).toContain(x);
    expect(words).toContain(content.message.replace(/\s+/g, " "));
    for (const e of card.events) for (const x of [e.label, e.venue, e.address, e.when]) expect(words).toContain(x);
    for (const p of [...card.bride.parents, ...card.groom.parents]) expect(words).toContain(p);
    if (card.day) expect(words).toContain(card.day.lunar);
    expect(words.includes("Còn 10 ngày")).toBe(card.day !== null);
    expect(words).not.toMatch(/undefined|null|NaN/);
    expect(html).not.toContain("0000000000");

    const shown = new Set([...html.matchAll(/data-id="([^"]+)"/g)].map((m) => m[1]));
    const wanted = [card.cover, card.bride.photo, card.groom.photo, ...card.rows.flatMap((r) => r.photos)].flatMap((p) => (p ? [p.id] : []));
    expect([...shown].sort()).toEqual(wanted.sort());
    expect(html.match(/<h1/g)?.length ?? 0).toBeGreaterThan(0);
  });
});

it("tên hiệu ứng không trùng nhau giữa các mẫu", () => {
  const src = new URL("./", import.meta.url);
  const names = readdirSync(src, { recursive: true, encoding: "utf8" })
    .filter((f) => f.endsWith(".css"))
    .flatMap((f) => [...readFileSync(new URL(f.replaceAll("\\", "/"), src), "utf8").matchAll(/@keyframes ([\w-]+)/g)].map((m) => m[1]));
  expect(names.filter((n, i) => names.indexOf(n) !== i)).toEqual([]);
});
