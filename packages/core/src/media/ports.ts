export interface MediaVariant {
  key: string;
  width: number;
  label: string;
}

export interface MediaAsset {
  id: string;
  agencyId: string;
  invitationId: string;
  kind: "image";
  key: string;
  mime: string;
  bytes: number;
  variants: MediaVariant[];
  createdAt: Date;
}

export interface MediaStore {
  /** Viết file variants + ghi row media_assets, trả asset đầy đủ */
  put(input: {
    id: string;
    agencyId: string;
    invitationId: string;
    kind: "image";
    buffer: Buffer;
    mime: string;
  }): Promise<MediaAsset>;
  listByInvitation(invitationId: string): Promise<MediaAsset[]>;
  totalBytes(): Promise<number>;
  delete(invitationId: string, id: string): Promise<boolean>;
}
