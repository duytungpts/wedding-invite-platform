import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import type { MediaAsset, MediaStore, MediaVariant } from "@wedding/core";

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

async function sumDirectoryBytes(dir: string): Promise<number> {
  let entries;
  try {
    entries = await fs.readdir(dir, { withFileTypes: true });
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return 0;
    throw err;
  }
  let total = 0;
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      total += await sumDirectoryBytes(full);
    } else if (entry.isFile() && !entry.name.endsWith(".meta.json")) {
      const stat = await fs.stat(full);
      total += stat.size;
    }
  }
  return total;
}

export class SharpMediaStorage implements MediaStore {
  constructor(
    private readonly rootDir: string,
    private readonly agencyId: string,
  ) {}

  async put(input: {
    id: string;
    agencyId: string;
    invitationId: string;
    kind: "image";
    buffer: Buffer;
    mime: string;
  }): Promise<MediaAsset> {
    const agency = assertSafeId(input.agencyId, "agencyId");
    const invId = assertSafeId(input.invitationId, "invitationId");
    const id = assertSafeId(input.id, "id");

    const dir = path.join(this.rootDir, agency, invId);
    await fs.mkdir(dir, { recursive: true });

    const origKey = `${agency}/${invId}/${id}-orig.webp`;
    const largeKey = `${agency}/${invId}/${id}-1600.webp`;
    const thumbKey = `${agency}/${invId}/${id}-400.webp`;

    const [origBuf, largeBuf, thumbBuf] = await Promise.all([
      sharp(input.buffer).rotate().webp({ quality: 88 }).toBuffer(),
      sharp(input.buffer)
        .rotate()
        .resize({ width: 1600, withoutEnlargement: true })
        .webp({ quality: 82 })
        .toBuffer(),
      sharp(input.buffer)
        .rotate()
        .resize({ width: 400, withoutEnlargement: true })
        .webp({ quality: 76 })
        .toBuffer(),
    ]);

    await Promise.all([
      fs.writeFile(path.join(this.rootDir, origKey), origBuf),
      fs.writeFile(path.join(this.rootDir, largeKey), largeBuf),
      fs.writeFile(path.join(this.rootDir, thumbKey), thumbBuf),
    ]);

    const variants: MediaVariant[] = [
      { key: largeKey, width: 1600, label: "large" },
      { key: thumbKey, width: 400, label: "thumb" },
    ];

    const asset: MediaAsset = {
      id,
      agencyId: agency,
      invitationId: invId,
      kind: "image",
      key: origKey,
      mime: "image/webp",
      bytes: origBuf.length + largeBuf.length + thumbBuf.length,
      variants,
      createdAt: new Date(),
    };

    await fs.writeFile(
      path.join(dir, `${id}.meta.json`),
      JSON.stringify({ ...asset, createdAt: asset.createdAt.toISOString() }),
      "utf8",
    );

    return asset;
  }

  async listByInvitation(invitationId: string): Promise<MediaAsset[]> {
    const agency = assertSafeId(this.agencyId, "agencyId");
    const invId = assertSafeId(invitationId, "invitationId");
    const dir = path.join(this.rootDir, agency, invId);
    let entries: string[];
    try {
      entries = await fs.readdir(dir);
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code === "ENOENT") return [];
      throw err;
    }
    const metas = entries.filter((f) => f.endsWith(".meta.json"));
    const assets: MediaAsset[] = [];
    for (const file of metas) {
      const raw = await fs.readFile(path.join(dir, file), "utf8");
      const parsed = JSON.parse(raw) as Omit<MediaAsset, "createdAt"> & { createdAt: string };
      assets.push({ ...parsed, createdAt: new Date(parsed.createdAt) });
    }
    assets.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
    return assets;
  }

  async totalBytes(): Promise<number> {
    return sumDirectoryBytes(this.rootDir);
  }

  async delete(invitationId: string, id: string): Promise<boolean> {
    const agency = assertSafeId(this.agencyId, "agencyId");
    const invId = assertSafeId(invitationId, "invitationId");
    const safeId = assertSafeId(id, "id");
    const dir = path.join(this.rootDir, agency, invId);
    const metaPath = path.join(dir, `${safeId}.meta.json`);
    try {
      const raw = await fs.readFile(metaPath, "utf8");
      const asset = JSON.parse(raw) as MediaAsset;
      const keys = [asset.key, ...asset.variants.map((v) => v.key)];
      await Promise.all([
        fs.rm(metaPath, { force: true }),
        ...keys.map((k) => fs.rm(path.join(this.rootDir, k), { force: true })),
      ]);
      return true;
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code === "ENOENT") return false;
      throw err;
    }
  }
}
