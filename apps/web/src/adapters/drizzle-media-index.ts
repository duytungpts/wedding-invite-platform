import { and, asc, eq, sum } from "drizzle-orm";
import type { MediaAsset } from "@wedding/core";
import type { Db } from "../db/client";
import { mediaAssets } from "../db/schema";
import type { MediaIndex } from "./sharp-media-storage";

/** Danh mục ảnh trong CSDL, để cộng dung lượng mà không phải quét ổ đĩa. */
export class DrizzleMediaIndex implements MediaIndex {
  constructor(private readonly db: Db) {}

  async insert(asset: MediaAsset): Promise<void> {
    await this.db.insert(mediaAssets).values(asset);
  }

  async list(invitationId: string): Promise<MediaAsset[]> {
    return this.db.select().from(mediaAssets).where(eq(mediaAssets.invitationId, invitationId)).orderBy(asc(mediaAssets.createdAt));
  }

  async totalBytes(): Promise<number> {
    const rows = await this.db.select({ total: sum(mediaAssets.bytes) }).from(mediaAssets);
    return Number(rows[0]?.total ?? 0);
  }

  async remove(invitationId: string, id: string): Promise<MediaAsset | null> {
    const rows = await this.db
      .delete(mediaAssets)
      .where(and(eq(mediaAssets.invitationId, invitationId), eq(mediaAssets.id, id)))
      .returning();
    return rows[0] ?? null;
  }
}
