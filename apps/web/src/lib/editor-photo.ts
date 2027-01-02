import { isSmallPhoto, type MediaAsset, type Tones } from "@wedding/core";

/** Thông tin ảnh mà màn hình tạo thiệp cần. */
export interface EditorPhoto {
  id: string;
  url: string;
  width: number;
  height: number;
  small: boolean;
  palette: Tones;
}

export const toEditorPhoto = (a: MediaAsset): EditorPhoto => ({
  id: a.id,
  url: `/media/${a.variants[0]!.key}`,
  width: a.width,
  height: a.height,
  small: isSmallPhoto(a),
  palette: a.palette,
});
