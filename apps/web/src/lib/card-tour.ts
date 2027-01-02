// Tìm từng phần của thiệp đang chạy trong khung để cuộn tới đó. Dùng được cho mọi mẫu vì các mẫu chung mảnh ghép.

/** "open" là lúc vừa mở thiệp. */
export type Stop = "open" | "family" | "day" | "place" | "album" | "reply" | "gift";

const PARTS: Record<Exclude<Stop, "open">, string> = {
  family: ".fam, h2[data-fit]",
  day: ".cal, .lich",
  place: "a.lk[href]",
  album: ".alb, .strip, .row",
  reply: "[data-open=rsvp]",
  gift: "[data-open=gift]",
};

/** Mẫu dựng theo phần: mỗi mục là một phần riêng nằm giữa thiệp. */
const SECTION_PARTS: typeof PARTS = { family: ".hai-ho, .doi", day: ".ngay-cuoi", place: "#s-place .khung", album: "#s-gallery .khung", reply: "#s-rsvp .khung", gift: "#s-gift .khung" };

/** Vị trí cuộn để phần đó nằm gọn trên màn hình. null khi thiệp không có phần này. */
export function stopAt(win: Window, stop: Stop): number | null {
  if (stop === "open") return 0;
  const bySection = !!win.document.querySelector("#card .bst");
  const el = win.document.querySelector<HTMLElement>(`#card :is(${(bySection ? SECTION_PARTS : PARTS)[stop]})`);
  if (!el) return null;
  const screen = win.innerHeight;
  const top = (e: Element) => e.getBoundingClientRect().top + win.scrollY;
  const max = win.document.documentElement.scrollHeight - screen;
  const fit = (y: number) => Math.round(Math.max(0, Math.min(max, y)));

  // Hai nút này luôn ở phần kết, và có mẫu chỉ hiện đủ phần kết khi cuộn hết thiệp
  if (!bySection && (stop === "reply" || stop === "gift")) return max;

  // Cảnh được giữ trên màn hình: dừng khi cảnh gần diễn xong
  const scene = el.closest<HTMLElement>("[data-pin=hold]");
  if (scene) return fit(top(scene) + (scene.offsetHeight - screen) * 0.85);

  // Lớp trượt chồng lên nhau: vị trí đang dính không phải vị trí thật
  const layer = el.closest<HTMLElement>("[data-layer]");
  if (layer) {
    const before = layer.style.position;
    layer.style.position = "relative";
    const y = top(layer);
    layer.style.position = before;
    return fit(y);
  }

  const height = el.offsetHeight;
  return fit(height > screen * 0.7 ? top(el) - 70 : top(el) + height / 2 - screen / 2);
}

/** Phần đang xem: phần gần nhất đã cuộn tới. */
export function currentStop(stops: [Stop, number][], y: number, screen: number): Stop | null {
  let now: [Stop, number] | null = null;
  for (const s of stops) if (s[1] <= y + screen * 0.12 && (!now || s[1] > now[1])) now = s;
  return now?.[0] ?? null;
}
