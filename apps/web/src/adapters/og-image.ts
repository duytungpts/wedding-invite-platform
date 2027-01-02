import fs from "node:fs/promises";
import path from "node:path";
import sharp, { type OverlayOptions } from "sharp";
import { defaultFocus, describeDay, type MediaAsset, type PublishedCard } from "@wedding/core";
import { resolveMediaRoot, resolveSafeMediaPath } from "./sharp-media-storage";

// Ảnh hiện khi gửi link qua Zalo, Facebook: ảnh bìa một bên, tên và ngày trên khối màu một bên.

const W = 1200, H = 630, HALF = 600;

const escapeXml = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export function resolveOgImagePath(slug: string, rootDir = resolveMediaRoot()): string | null {
  if (!/^[a-z0-9-]+$/.test(slug)) return null;
  return resolveSafeMediaPath(rootDir, ["og", `${slug}.png`]);
}

/** Ngắt tên quá dài thành hai dòng rồi chọn cỡ chữ vừa khung. */
function nameLines(name: string): string[] {
  if (name.length <= 16) return [name];
  const words = name.split(" ");
  let first = "";
  while (words.length > 1 && (first + words[0]).length < name.length / 2) first += (first ? " " : "") + words.shift();
  return first ? [first, words.join(" ")] : [name];
}

export async function generateOgImage(input: { slug: string; card: PublishedCard; cover: MediaAsset | null; rootDir?: string }): Promise<void> {
  const rootDir = input.rootDir ?? resolveMediaRoot();
  const outPath = resolveOgImagePath(input.slug, rootDir);
  if (!outPath) throw new Error(`Đường dẫn không hợp lệ: ${input.slug}`);
  const { content, colors } = input.card;

  const layers: OverlayOptions[] = [];
  if (input.cover) {
    const { width, height, variants } = input.cover;
    const scale = Math.max(HALF / width, H / height);
    const w = Math.max(HALF, Math.round(width * scale)), h = Math.max(H, Math.round(height * scale));
    const focus = content.photos.find((p) => p.role === "cover")?.focus ?? defaultFocus({ width, height });
    const at = (c: number, size: number, frame: number) => Math.round(Math.max(0, Math.min(size - frame, c * size - frame / 2)));
    layers.push({
      input: await sharp(await fs.readFile(path.join(rootDir, variants[variants.length - 1]!.key)))
        .resize(w, h, { fit: "fill" })
        .extract({ left: at(focus.x, w, HALF), top: at(focus.y, h, H), width: HALF, height: H })
        .toBuffer(),
      left: 0,
      top: 0,
    });
  }

  const day = describeDay(content.couple.weddingDate);
  const bride = nameLines(content.couple.bride.name), groom = nameLines(`và ${content.couple.groom.name}`);
  const lines = [...bride, ...groom];
  const size = Math.min(76, 500 / (0.56 * Math.max(...lines.map((l) => l.length))), 330 / lines.length / 1.2);
  const top = 300 - ((lines.length - 1) * size * 1.2) / 2;
  const name = 'font-family="Noto Serif Display, DejaVu Serif, Georgia, serif"', body = 'font-family="Be Vietnam Pro, DejaVu Sans, Segoe UI, sans-serif"';
  layers.push({
    input: Buffer.from(
      `<svg width="${HALF}" height="${H}" xmlns="http://www.w3.org/2000/svg"><g fill="#ffffff">
      ${lines.map((l, i) => `<text x="50" y="${top + i * size * 1.2}" ${name} font-size="${size}">${escapeXml(l)}</text>`).join("")}
      <text x="50" y="${H - 100}" ${body} font-size="30">${escapeXml(day.weekday)}</text>
      <text x="50" y="${H - 58}" ${body} font-size="30">${content.couple.weddingDate.split("-").reverse().join("/")}</text></g></svg>`,
    ),
    left: HALF,
    top: 0,
  });

  const png = await sharp({ create: { width: W, height: H, channels: 3, background: colors.dark } }).composite(layers).png().toBuffer();
  await fs.mkdir(path.dirname(outPath), { recursive: true });
  await fs.writeFile(outPath, png);
}
