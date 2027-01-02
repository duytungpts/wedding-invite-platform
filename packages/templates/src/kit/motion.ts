import { cropPosition } from "@wedding/core/album";
import { layerTops } from "./layers";
import { coverAmount, drift, heldProgress, passRange, progress, wordsLit, type Box } from "./scroll";

/** Đưa điểm giữ của từng ảnh vào giữa khung. */
function placePhotos(root: HTMLElement) {
  for (const img of root.querySelectorAll<HTMLImageElement>("img[data-ratio]")) {
    if (!img.clientHeight || img.classList.contains("all")) continue;
    const at = cropPosition({ x: Number(img.dataset.x), y: Number(img.dataset.y) }, Number(img.dataset.ratio), img.clientWidth / img.clientHeight);
    img.style.objectPosition = `${at.x}% ${at.y}%`;
  }
}

/** data-fit="cỡ lớn nhất,nhỏ nhất,lớn nhất trên máy tính": thu chữ cho vừa một dòng, tới mức nhỏ nhất thì xuống dòng. */
function fitText(root: HTMLElement) {
  for (const e of root.querySelectorAll<HTMLElement>("[data-fit]")) {
    const [max, min, wide = max] = e.dataset.fit!.split(",").map(Number) as [number, number, number?];
    const desktop = innerWidth >= 900;
    const least = desktop ? Math.max(min, wide / 4) : min;
    let size = desktop ? wide : max;
    const over = () => e.scrollWidth > e.clientWidth + 1;
    e.style.whiteSpace = "nowrap";
    e.style.fontSize = `${size}px`;
    while (size > least && over()) e.style.fontSize = `${--size}px`;
    if (over()) e.style.whiteSpace = "normal";
  }
}

function countUp(e: HTMLElement) {
  const target = Number(e.dataset.count);
  const start = performance.now();
  const step = (t: number) => {
    const p = Math.min(1, (t - start) / 1100);
    e.textContent = String(Math.max(1, Math.round(target * (1 - (1 - p) ** 3))));
    if (p < 1 && e.isConnected) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/** Phần màn hình dành cho thiệp, trừ thanh nút nằm dưới. */
export const visibleHeight = (root: Element) => innerHeight - (parseFloat(getComputedStyle(root).getPropertyValue("--bar")) || 0);

const boxOf = (e: Element): Box => {
  const r = e.getBoundingClientRect();
  return { top: r.top + scrollY, height: r.height };
};

/**
 * Bật chuyển động cho cả thiệp. Trả hàm dọn dẹp. Mẫu đánh dấu phần tử, bộ này đặt số cho CSS dùng:
 * - data-pin="hold": cảnh giữ lại khi cuộn, --t từ 0 đến 1. Thêm data-late thì phần bên trong hiện sau.
 * - data-pin="pass": cảnh đi qua, --t từ 0 đến 1.
 * - data-drift: --q từ 1 đến -1. data-parallax: ảnh bên trong trôi nhẹ.
 * - data-say: từng từ sáng dần. data-layer: lớp chồng, --cv là phần bị che. data-strip: dải ảnh ngang.
 */
export function startMotion(root: HTMLElement): () => void {
  const live = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  root.classList.toggle("live", live);
  root.dataset.ready = "1";

  let drifts: { e: HTMLElement; photo: boolean; box: Box }[] = [];
  let pins: { e: HTMLElement; box: Box; at: (y: number) => number; late: boolean }[] = [];
  let says: { box: Box; words: HTMLElement[] }[] = [];
  let screen = innerHeight;
  let layers: { e: HTMLElement; next: number | null }[] = [];

  const all = (selector: string, within: Element = root) => [...within.querySelectorAll<HTMLElement>(selector)];

  const layout = () => {
    fitText(root);
    placePhotos(root);
    if (!live) return;
    measure();
    scrolled();
  };

  const measure = () => {
    screen = visibleHeight(root);
    // Hai bước này làm đổi chiều cao trang nên phải xong trước khi đo các phần khác
    for (const strip of all("[data-strip]")) {
      const extra = Math.max(0, strip.scrollWidth - strip.parentElement!.clientWidth);
      const scene = strip.closest<HTMLElement>("[data-pin]")!;
      scene.style.setProperty("--ex", `${extra}px`);
      scene.style.height = `calc(var(--vh) + ${Math.round(extra * 0.85)}px)`;
    }
    // data-free: nội dung cao hơn màn hình thì không giữ cảnh, để khách đọc được hết
    for (const scene of all('[data-pin="hold"]')) {
      scene.classList.remove("free");
      const stage = scene.firstElementChild as HTMLElement;
      if (scene.dataset.free === undefined) continue;
      const gap = parseFloat(getComputedStyle(stage).rowGap) || 0;
      const heights = [...stage.children].map((c) => (c as HTMLElement).offsetHeight);
      const columns = getComputedStyle(stage).gridTemplateColumns.split(" ").length;
      const over = [...stage.children].some((c) => getComputedStyle(c).position === "absolute")
        ? [...stage.children].some((c) => c.scrollHeight > c.clientHeight + 1)
        : (columns > 1 ? Math.max(...heights) : heights.reduce((h, c) => h + c + gap, 0)) > screen - 10;
      scene.classList.toggle("free", over);
    }

    const maxScroll = document.documentElement.scrollHeight - innerHeight;
    drifts = all("[data-parallax] figure img:not(.all), [data-drift]").map((e) => {
      const photo = e.tagName === "IMG";
      return { e, photo, box: boxOf(e.closest(photo ? "figure" : "[data-box], section")!) };
    });
    pins = all("[data-pin]").map((e) => {
      const box = boxOf(e);
      const range = passRange(box, screen, maxScroll);
      const at = e.dataset.pin === "pass"
        ? (y: number) => progress(y, range)
        : e.classList.contains("free")
          ? (y: number) => Math.max(0, Math.min(1, (y + screen * 0.7 - box.top) / (box.height * 0.6)))
          : (y: number) => heldProgress(box, y, screen);
      return { e, box, at, late: e.dataset.late !== undefined };
    });
    says = all("[data-say]").map((e) => ({ box: boxOf(e), words: all("span", e) }));
    const tops = layerTops(root);
    layers = tops.map(({ e }, i) => {
      // Lớp cao hơn màn hình chỉ dừng khi khách đã đọc tới đáy
      e.style.setProperty("--top", `${Math.min(0, screen - e.offsetHeight)}px`);
      return { e, next: tops[i + 1]?.top ?? null };
    });
  };

  const reveal = (e: HTMLElement, fast = false) => {
    if (e.classList.contains("in")) return;
    e.classList.toggle("now", fast); // cuộn nhanh thì hiện gần như ngay, không để khoảng trắng
    e.classList.add("in");
    if (e.dataset.count) countUp(e);
    if (e.closest(".bye")) root.querySelector(".fall")?.classList.add("go");
  };

  const scrolled = () => {
    const y = scrollY, H = screen;
    const away = (b: Box, margin: number) => b.top > y + H + margin || b.top + b.height < y - margin;
    for (const d of drifts) {
      if (away(d.box, 80)) continue;
      const v = drift(d.box, y, H);
      if (d.photo) d.e.style.translate = `0 ${(-v * 5.5).toFixed(2)}%`;
      else d.e.style.setProperty("--q", v.toFixed(3));
    }
    for (const p of pins) {
      const t = p.at(y);
      p.e.style.setProperty("--t", t.toFixed(4));
      if (p.late && t > 0.3) {
        p.late = false;
        all(".fx, [data-count]", p.e).forEach((e) => reveal(e));
      }
    }
    for (const s of says) {
      const n = wordsLit(s.box, y, H, s.words.length);
      s.words.forEach((w, i) => w.classList.toggle("lit", i < n));
    }
    for (const l of layers) if (l.next !== null) l.e.style.setProperty("--cv", coverAmount(l.next, y, H).toFixed(3));
    if (y + innerHeight >= document.documentElement.scrollHeight - 4) {
      root.querySelectorAll<HTMLElement>(".fx:not(.in), .rv:not(.in)").forEach((e) => reveal(e));
    }
  };

  let io: IntersectionObserver | null = null;
  let frame = 0;
  const onScroll = () => {
    frame ||= requestAnimationFrame(() => {
      frame = 0;
      scrolled();
    });
  };
  if (live) {
    io = new IntersectionObserver(
      (entries) => {
        for (const x of entries) {
          const r = x.boundingClientRect;
          if (!x.isIntersecting && r.bottom >= 0) continue;
          reveal(x.target as HTMLElement, r.top < innerHeight * 0.3 && scrollY > 40);
          io!.unobserve(x.target);
        }
      },
      { threshold: 0.05, rootMargin: "0px 0px -5% 0px" },
    );
    root.querySelectorAll(".rv:not(.in), .fx:not(.in), [data-count]:not(.in)").forEach((e) => e.closest("[data-late]") || io!.observe(e));
    addEventListener("scroll", onScroll, { passive: true });
  }

  // Chỉ xếp lại khi đổi chiều ngang: thanh địa chỉ điện thoại co giãn chỉ làm đổi chiều cao
  let width = innerWidth;
  const onResize = () => {
    if (innerWidth === width) return;
    width = innerWidth;
    layout();
  };
  let alive = true;
  layout();
  addEventListener("resize", onResize);
  void document.fonts.ready.then(() => alive && layout());

  return () => {
    alive = false;
    io?.disconnect();
    cancelAnimationFrame(frame);
    removeEventListener("scroll", onScroll);
    removeEventListener("resize", onResize);
  };
}
