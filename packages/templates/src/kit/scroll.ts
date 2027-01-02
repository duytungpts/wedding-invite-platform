// Phép tính cho chuyển động theo tay cuộn. Không đụng tới trang nên kiểm thử được.

export interface Box {
  top: number;
  height: number;
}

const clamp = (n: number, min = 0, max = 1) => Math.max(min, Math.min(max, n));

export const progress = (y: number, { from, to }: { from: number; to: number }) => clamp((y - from) / (to - from));

/** Cảnh giữ lại trên màn hình: 0 khi chạm đỉnh, 1 khi sắp trôi đi. */
export const heldProgress = (b: Box, y: number, screen: number) => clamp((y - b.top) / Math.max(1, b.height - screen));

/** Cảnh đi qua màn hình: xong khi tới gần giữa, và luôn xong trước khi hết trang. */
export function passRange(b: Box, screen: number, maxScroll: number): { from: number; to: number } {
  const to = Math.max(1, Math.min(b.top + b.height / 2 - screen * 0.45, maxScroll - 4));
  return { from: Math.min(b.top - screen * 0.92, to - 120), to };
}

/** Số từ đã sáng trong lời mời. */
export const wordsLit = (b: Box, y: number, screen: number, count: number) =>
  Math.round(clamp((y + screen * 0.82 - b.top) / (b.height + screen * 0.32)) * count);

/** Lớp đang xem bị lớp sau che bao nhiêu phần. */
export const coverAmount = (nextTop: number, y: number, screen: number) => clamp((y + screen - nextTop) / screen);

/** 1 khi vừa vào màn hình từ dưới, 0 ở giữa, -1 khi ra ở trên. */
export const drift = (b: Box, y: number, screen: number) => clamp((b.top + b.height / 2 - y - screen / 2) / ((screen + b.height) / 2), -1, 1);
