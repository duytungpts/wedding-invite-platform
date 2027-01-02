// Xếp album theo khuôn của mẫu và đặt điểm giữ khi cắt ảnh. Xem docs/KIEN-TRUC-HE-THONG.md mục 4.3.

interface Size {
  width: number;
  height: number;
}
export interface Focus {
  x: number;
  y: number;
}
export interface AlbumRow<T> {
  pattern: string;
  photos: T[];
}

export function photoKind(p: Size): "L" | "P" | "S" {
  const r = p.width / p.height;
  return r >= 1.15 ? "L" : r <= 0.87 ? "P" : "S";
}

const WRONG_ORIENTATION = 100;
const REPEATED_PATTERN = 0.3;
const SINGLE_PHOTO = 0.2;

/** Giữ thứ tự ảnh, chọn chuỗi khuôn có tổng điểm phạt thấp nhất. */
export function arrangeAlbum<T extends Size>(photos: T[], patterns: readonly string[]): AlbumRow<T>[] {
  const best: ({ cost: number; pattern: number; from: number } | null)[] = Array(photos.length + 1).fill(null);
  best[0] = { cost: 0, pattern: -1, from: 0 };
  for (let i = 0; i < photos.length; i++) {
    const here = best[i];
    if (!here) continue;
    patterns.forEach((pattern, k) => {
      const end = i + pattern.length;
      if (end > photos.length) return;
      let cost = here.cost + (here.pattern === k ? REPEATED_PATTERN : 0) + (pattern.length === 1 ? SINGLE_PHOTO : 0);
      [...pattern].forEach((frame, x) => {
        const kind = photoKind(photos[i + x]!);
        if (kind !== "S" && kind !== frame) cost += WRONG_ORIENTATION;
      });
      const old = best[end];
      if (!old || cost < old.cost) best[end] = { cost, pattern: k, from: i };
    });
  }
  const rows: AlbumRow<T>[] = [];
  for (let end = photos.length; end > 0; ) {
    const b = best[end]!;
    rows.unshift({ pattern: patterns[b.pattern]!, photos: photos.slice(b.from, end) });
    end = b.from;
  }
  return rows;
}

export function defaultFocus(p: Size): Focus {
  return { x: 0.5, y: p.width > p.height ? 0.4 : 0.3 };
}

/** Phần trăm cho object-position: đưa điểm giữ vào giữa khung mà không vượt mép ảnh. */
export function cropPosition(focus: Focus, photoRatio: number, frameRatio: number): Focus {
  const k = photoRatio / frameRatio;
  const at = (c: number, z: number) => Math.max(0, Math.min(1, (c * z - 0.5) / (z - 1))) * 100;
  if (Math.abs(k - 1) < 0.005) return { x: 50, y: 50 };
  return k > 1 ? { x: at(focus.x, k), y: 50 } : { x: 50, y: at(focus.y, 1 / k) };
}
