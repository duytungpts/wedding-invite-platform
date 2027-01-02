import type { Tones } from "../card/color";

export interface MediaVariant {
  key: string;
  width: number;
}

export interface MediaAsset {
  id: string;
  agencyId: string;
  invitationId: string;
  /** Kích thước sau khi xoay đúng chiều. */
  width: number;
  height: number;
  bytes: number;
  /** Từ nhỏ tới lớn. */
  variants: MediaVariant[];
  palette: Tones;
  createdAt: Date;
}

export interface MediaStore {
  /** Kiểm tra, tạo các cỡ ảnh, ghi tệp và ghi vào danh mục. Ảnh không đọc được thì ném ValidationError. */
  put(input: { id: string; agencyId: string; invitationId: string; buffer: Buffer }): Promise<MediaAsset>;
  listByInvitation(invitationId: string): Promise<MediaAsset[]>;
  totalBytes(): Promise<number>;
  delete(invitationId: string, id: string): Promise<boolean>;
}
