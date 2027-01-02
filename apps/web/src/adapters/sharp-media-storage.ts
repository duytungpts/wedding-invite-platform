import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { paletteFromPixels, ValidationError, type MediaAsset, type MediaStore } from "@wedding/core";

const SAFE_SEGMENT = /^[a-zA-Z0-9._-]+$/;

export function resolveMediaRoot(): string {
  return path.resolve(process.env.MEDIA_DIR ?? path.join(process.cwd(), ".media"));
}

export function getQuotaBytes(): number {
  const gbRaw = process.env.MEDIA_QUOTA_GB;
  const gb = gbRaw !== undefined && gbRaw !== "" ? Number(gbRaw) : 15;
  if (!Number.isFinite(gb) || gb < 0) return 15 * 1024 * 1024 * 1024;
  return Math.floor(gb * 1024 * 1024 * 1024);
}

/**
 * Chặn path traversal: từ chối mọi segment chứa `..`, slash, null byte hoặc thoát khỏi root.
 * Trả về đường dẫn tuyệt đối hợp lệ hoặc null nếu không an toàn.
 */
export function resolveSafeMediaPath(rootDir: string, segments: string[]): string | null {
  if (!segments.length) return null;
  for (const seg of segments) {
    if (!seg || seg === "." || seg === ".." || seg.includes("..") || !SAFE_SEGMENT.test(seg)) {
      return null;
    }
  }
  const resolvedRoot = path.resolve(rootDir);
  const candidate = path.resolve(resolvedRoot, ...segments);
  if (candidate === resolvedRoot || !candidate.startsWith(resolvedRoot + path.sep)) {
    return null;
  }
  return candidate;
}

function assertSafeId(value: string, label: string): string {
  if (!SAFE_SEGMENT.test(value) || value.includes("..")) {
    throw new Error(`Invalid ${label}: ${value}`);
  }
  return value;
}

/** Danh mục ảnh. Tệp nằm trên ổ đĩa, thông tin nằm ở đây. */
export interface MediaIndex {
  insert(asset: MediaAsset): Promise<void>;
  list(invitationId: string): Promise<MediaAsset[]>;
  totalBytes(): Promise<number>;
  remove(invitationId: string, id: string): Promise<MediaAsset | null>;
}

const ORIGINAL_MAX = 2560;
const WIDTHS = [480, 960, 1600];
const FORMATS = new Set(["jpeg", "png", "webp"]);

function isHeic(b: Buffer): boolean {
  return b.toString("latin1", 4, 8) === "ftyp" && /^(hei|hev|mif|msf)/.test(b.toString("latin1", 8, 12));
}

export class SharpMediaStorage implements MediaStore {
  constructor(
    private readonly rootDir: string,
    private readonly index: MediaIndex,
  ) {}

  async put(input: { id: string; agencyId: string; invitationId: string; buffer: Buffer }): Promise<MediaAsset> {
    const agency = assertSafeId(input.agencyId, "agencyId");
    const invId = assertSafeId(input.invitationId, "invitationId");
    const id = assertSafeId(input.id, "id");

    if (isHeic(input.buffer)) {
      throw new ValidationError("Ảnh HEIC của iPhone cần đổi sang JPG trước khi tải lên");
    }
    // Xoay đúng chiều và bỏ dữ liệu kèm ảnh, gồm cả vị trí chụp
    let original: { data: Buffer; info: { width: number; height: number } };
    try {
      const meta = await sharp(input.buffer).metadata();
      if (!FORMATS.has(meta.format ?? "")) throw new Error("định dạng không nhận");
      original = await sharp(input.buffer)
        .rotate()
        .resize({ width: ORIGINAL_MAX, height: ORIGINAL_MAX, fit: "inside", withoutEnlargement: true })
        .flatten({ background: "#ffffff" })
        .webp({ quality: 88 })
        .toBuffer({ resolveWithObject: true });
    } catch {
      throw new ValidationError("Không mở được ảnh. Hãy dùng ảnh JPG, PNG hoặc WebP");
    }
    const { width, height } = original.info;
    const smaller = await Promise.all(
      WIDTHS.filter((w) => w < width).map(async (w) => ({ width: w, data: await sharp(original.data).resize({ width: w }).webp({ quality: 80 }).toBuffer() })),
    );
    const files = [...smaller, { width, data: original.data }].map((f) => ({ ...f, key: `${agency}/${invId}/${id}-${f.width}.webp` }));
    const pixels = await sharp(original.data).resize(60, 80, { fit: "fill" }).ensureAlpha().raw().toBuffer();

    const asset: MediaAsset = {
      id,
      agencyId: agency,
      invitationId: invId,
      width,
      height,
      bytes: files.reduce((n, f) => n + f.data.length, 0),
      variants: files.map(({ key, width: w }) => ({ key, width: w })),
      palette: paletteFromPixels(pixels),
      createdAt: new Date(),
    };
    await fs.mkdir(path.join(this.rootDir, agency, invId), { recursive: true });
    try {
      await Promise.all(files.map((f) => fs.writeFile(path.join(this.rootDir, f.key), f.data)));
      await this.index.insert(asset);
    } catch (err) {
      await this.removeFiles(asset);
      throw err;
    }
    return asset;
  }

  listByInvitation(invitationId: string): Promise<MediaAsset[]> {
    return this.index.list(invitationId);
  }

  totalBytes(): Promise<number> {
    return this.index.totalBytes();
  }

  async delete(invitationId: string, id: string): Promise<boolean> {
    const asset = await this.index.remove(invitationId, id);
    if (asset) await this.removeFiles(asset);
    return asset !== null;
  }

  private async removeFiles(asset: MediaAsset): Promise<void> {
    await Promise.all(asset.variants.map((v) => fs.rm(path.join(this.rootDir, v.key), { force: true })));
  }
}
