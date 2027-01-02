import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { ValidationError } from "@wedding/core";

export const MAX_LOGO_BYTES = 5 * 1024 * 1024;
const FORMATS = new Set(["jpeg", "png", "webp"]);

/** Thu nhỏ logo, giữ nền trong suốt. Mỗi lần đổi logo có tên tệp mới vì trình duyệt nhớ ảnh rất lâu. */
export async function saveLogo(root: string, agencyId: string, input: Buffer): Promise<string> {
  if (input.length > MAX_LOGO_BYTES) throw new ValidationError("Logo nặng hơn 5 MB. Chọn ảnh nhỏ hơn.");
  let data: Buffer;
  try {
    if (!FORMATS.has((await sharp(input).metadata()).format ?? "")) throw new Error("định dạng không nhận");
    data = await sharp(input).rotate().trim().resize({ width: 600, height: 200, fit: "inside", withoutEnlargement: true }).webp({ quality: 90 }).toBuffer();
  } catch {
    throw new ValidationError("Tệp này không mở được. Dùng ảnh PNG, JPG hoặc WebP.");
  }
  const key = `${agencyId}/thuong-hieu/logo-${Date.now()}.webp`;
  await fs.mkdir(path.dirname(path.join(root, key)), { recursive: true });
  await fs.writeFile(path.join(root, key), data);
  return key;
}

export const removeLogo = (root: string, key: string) => fs.rm(path.join(root, key), { force: true });
