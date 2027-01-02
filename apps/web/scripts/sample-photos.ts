import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import sharp from "sharp";
import { paletteFromPixels } from "@wedding/core";

// Đọc kích thước và màu của ảnh mẫu trong public/mau-anh. Chạy lại khi thay ảnh mẫu.
const DIR = new URL("../public/mau-anh/", import.meta.url);
const out: Record<string, unknown> = {};
for (const file of readdirSync(DIR).filter((f) => f.endsWith(".webp")).sort()) {
  const buffer = readFileSync(new URL(file, DIR));
  const { width, height } = await sharp(buffer).metadata();
  out[file.replace(".webp", "")] = { width, height, palette: paletteFromPixels(await sharp(buffer).resize(60, 80, { fit: "fill" }).ensureAlpha().raw().toBuffer()) };
}
writeFileSync(new URL("../src/lib/sample-photos.json", import.meta.url), `${JSON.stringify(out, null, 2)}\n`);
