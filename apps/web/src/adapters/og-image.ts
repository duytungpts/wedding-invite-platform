import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import type { Invitation } from "@wedding/core";
import { resolveMediaRoot, resolveSafeMediaPath } from "./sharp-media-storage";

function escapeXml(input: string): string {
  return input
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

export function resolveOgImagePath(slug: string, rootDir = resolveMediaRoot()): string | null {
  if (!/^[a-z0-9-]+$/.test(slug)) return null;
  return resolveSafeMediaPath(rootDir, ["og", `${slug}.png`]);
}

export async function hasOgImage(slug: string, rootDir = resolveMediaRoot()): Promise<boolean> {
  const filePath = resolveOgImagePath(slug, rootDir);
  if (!filePath) return false;
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

export async function generateOgImage(input: {
  invitation: Invitation;
  rootDir?: string;
}): Promise<string> {
  const rootDir = input.rootDir ?? resolveMediaRoot();
  const slug = input.invitation.slug.toString();
  const outPath = resolveOgImagePath(slug, rootDir);
  if (!outPath) {
    throw new Error(`Slug không hợp lệ cho og-image: ${slug}`);
  }
  await fs.mkdir(path.dirname(outPath), { recursive: true });

  const { groomName, brideName, weddingDate } = input.invitation.couple;
  const primary = input.invitation.config.theme.primary || "#8b3a4c";
  const secondary = input.invitation.config.theme.secondary || "#24191e";

  const hero = input.invitation.config.sections.find((s) => s.kind === "hero");
  const coverUrl = hero && hero.kind === "hero" ? hero.coverImage : "";

  let baseBuffer: Buffer | null = null;
  if (coverUrl.startsWith("/media/")) {
    const keySegments = coverUrl.slice("/media/".length).split("/").filter(Boolean);
    const localCover = resolveSafeMediaPath(rootDir, keySegments);
    if (localCover) {
      try {
        const raw = await fs.readFile(localCover);
        baseBuffer = await sharp(raw).resize(1200, 630, { fit: "cover" }).png().toBuffer();
      } catch {
        baseBuffer = null;
      }
    }
  }

  const titleText = escapeXml(`${groomName} & ${brideName}`);
  const dateText = escapeXml(weddingDate.toString());

  const bgSvg = Buffer.from(
    `<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${escapeXml(primary)}" />
          <stop offset="100%" stop-color="${escapeXml(secondary)}" />
        </linearGradient>
      </defs>
      <rect width="1200" height="630" fill="url(#g)" />
      <circle cx="180" cy="120" r="220" fill="#ffffff" fill-opacity="0.06" />
      <circle cx="1040" cy="520" r="260" fill="#ffffff" fill-opacity="0.05" />
    </svg>`,
  );

  const overlaySvg = Buffer.from(
    `<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
      <rect width="1200" height="630" fill="rgba(18, 12, 16, 0.42)" />
      <rect x="44" y="44" width="1112" height="542" rx="18" fill="none" stroke="rgba(255,255,255,0.45)" stroke-width="2" />
      <text x="600" y="210" text-anchor="middle" font-family="Georgia, serif" font-size="28" letter-spacing="6" fill="#f7e7dc">THIỆP MỜI CƯỚI</text>
      <text x="600" y="330" text-anchor="middle" font-family="Georgia, serif" font-size="72" font-weight="bold" fill="#ffffff">${titleText}</text>
      <line x1="460" y1="380" x2="740" y2="380" stroke="rgba(255,255,255,0.6)" stroke-width="2" />
      <text x="600" y="445" text-anchor="middle" font-family="sans-serif" font-size="32" letter-spacing="3" fill="#f5ebe4">${dateText}</text>
    </svg>`,
  );

  const canvas = baseBuffer ? sharp(baseBuffer) : sharp(bgSvg);
  const png = await canvas
    .composite([{ input: overlaySvg, top: 0, left: 0 }])
    .png({ compressionLevel: 6 })
    .toBuffer();

  await fs.writeFile(outPath, png);
  return `og/${slug}.png`;
}
