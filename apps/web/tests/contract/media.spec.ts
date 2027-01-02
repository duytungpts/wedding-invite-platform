import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import sharp from "sharp";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { ValidationError, type MediaAsset } from "@wedding/core";
import { publishedRow } from "@wedding/core/testing";
import { generateOgImage } from "@web/adapters/og-image";
import { resolveSafeMediaPath, SharpMediaStorage, type MediaIndex } from "@web/adapters/sharp-media-storage";
import { GET as serveMedia } from "@web/app/media/[...key]/route";
import { GET as serveOg } from "@web/app/og/[slug]/route";

class MemoryIndex implements MediaIndex {
  rows: MediaAsset[] = [];
  fail = false;
  async insert(a: MediaAsset) {
    if (this.fail) throw new Error("mất kết nối CSDL");
    this.rows.push(a);
  }
  async list(id: string) {
    return this.rows.filter((r) => r.invitationId === id);
  }
  async totalBytes() {
    return this.rows.reduce((n, r) => n + r.bytes, 0);
  }
  async remove(_inv: string, id: string) {
    const a = this.rows.find((r) => r.id === id) ?? null;
    this.rows = this.rows.filter((r) => r !== a);
    return a;
  }
}

let dir: string;
let prev: string | undefined;
let index: MemoryIndex;
let store: SharpMediaStorage;
const image = (width: number, height: number, background = "#2f6f3a") => sharp({ create: { width, height, channels: 3, background } });
const put = (buffer: Buffer) => store.put({ id: "a1", agencyId: "local", invitationId: "inv-1", buffer });
const files = async () => (await fs.readdir(dir, { recursive: true, withFileTypes: true })).filter((f) => f.isFile()).map((f) => f.name);

beforeEach(async () => {
  dir = await fs.mkdtemp(path.join(os.tmpdir(), "wedding-media-"));
  prev = process.env.MEDIA_DIR;
  process.env.MEDIA_DIR = dir;
  index = new MemoryIndex();
  store = new SharpMediaStorage(dir, index);
});
afterEach(async () => {
  if (prev === undefined) delete process.env.MEDIA_DIR;
  else process.env.MEDIA_DIR = prev;
  await fs.rm(dir, { recursive: true, force: true });
});

describe("kho ảnh", () => {
  it("tạo đủ các cỡ, giới hạn bản gốc 2560 px, xóa là sạch tệp", async () => {
    const a = await put(await image(4000, 3000).jpeg().toBuffer());
    expect([a.width, a.height]).toEqual([2560, 1920]);
    expect(a.variants.map((v) => v.width)).toEqual([480, 960, 1600, 2560]);
    expect(a.palette.dark).not.toBe("#3a3633");
    expect(await files()).toHaveLength(4);
    const res = await serveMedia(new Request(`http://localhost/media/${a.variants[0]!.key}`), { params: Promise.resolve({ key: a.variants[0]!.key.split("/") }) });
    expect([res.status, res.headers.get("content-type")]).toEqual([200, "image/webp"]);
    expect(await store.delete("inv-1", "a1")).toBe(true);
    expect(await files()).toEqual([]);
  });

  it("ảnh điện thoại chụp dọc được xoay đúng chiều và bỏ dữ liệu vị trí", async () => {
    const buf = await image(600, 400).withExif({ IFD0: { Copyright: "bi-mat" }, IFD3: { GPSLatitude: "10/1 0/1 0/1" } }).withMetadata({ orientation: 6 }).jpeg().toBuffer();
    const a = await put(buf);
    expect([a.width, a.height]).toEqual([400, 600]);
    const meta = await sharp(await fs.readFile(path.join(dir, a.variants[a.variants.length - 1]!.key))).metadata();
    expect([meta.exif, meta.orientation]).toEqual([undefined, undefined]);
  });

  it("HEIC, SVG và tệp không phải ảnh bị từ chối, không để lại tệp", async () => {
    await expect(put(Buffer.from("\0\0\0\x18ftypheic\0\0\0\0", "latin1"))).rejects.toThrow(/HEIC/);
    await expect(put(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="9" height="9"/>'))).rejects.toThrow(ValidationError);
    await expect(put(Buffer.from("khong phai anh"))).rejects.toThrow(ValidationError);
    expect(await files()).toEqual([]);
  });

  it("ghi danh mục hỏng thì dọn tệp đã ghi", async () => {
    index.fail = true;
    await expect(put(await image(700, 500).png().toBuffer())).rejects.toThrow("mất kết nối CSDL");
    expect(await files()).toEqual([]);
  });

  it("không đọc được tệp ngoài kho", async () => {
    expect(resolveSafeMediaPath(dir, ["..", "..", ".env.local"])).toBeNull();
    const res = await serveMedia(new Request("http://localhost/media/x"), { params: Promise.resolve({ key: ["..", "..", ".env.local"] }) });
    expect(res.status).toBe(400);
  });
});

describe("ảnh chia sẻ", () => {
  it("ghép ảnh bìa với tên, trả PNG 1200x630; chưa có thì 404", async () => {
    const cover = await put(await image(900, 1200).jpeg().toBuffer());
    const inv = publishedRow();
    await generateOgImage({ slug: inv.slug, card: inv.published!, cover, rootDir: dir });
    const get = (slug: string) => serveOg(new Request(`http://localhost/og/${slug}`), { params: Promise.resolve({ slug }) });
    const res = await get(inv.slug);
    expect(res.headers.get("content-type")).toBe("image/png");
    const meta = await sharp(Buffer.from(await res.arrayBuffer())).metadata();
    expect([meta.width, meta.height]).toEqual([1200, 630]);
    expect((await get("chua-co")).status).toBe(404);
  });
});
