"use client";

import { useEffect, useRef } from "react";
import { drawLine, segments, type Marks } from "./route";
import { drawWide } from "./route-wide";

/** Bề rộng của khung vẽ. Trên 430px là bố cục máy tính. */
const frameOf = (root: HTMLElement) => (root.offsetWidth > 430 ? { width: 1200, draw: drawWide } : { width: 390, draw: drawLine });
const STEP = 3;
const PIECE = 60;
const HEART = "M0 7C-11 -1 -7 -9 0 -4C7 -9 11 -1 0 7Z";

/** Vị trí trong thiệp, không tính phần đang trượt vào. */
function place(e: HTMLElement, root: HTMLElement) {
  let x = 0, y = 0;
  for (let at: HTMLElement | null = e; at && at !== root; at = at.offsetParent as HTMLElement | null) {
    x += at.offsetLeft;
    y += at.offsetTop;
  }
  return { x, y, width: e.offsetWidth, height: e.offsetHeight };
}

function measure(root: HTMLElement, scale: number): Marks {
  const find = (mark: string) => [...root.querySelectorAll<HTMLElement>(`[data-mark="${mark}"]`)].map((e) => place(e, root).y / scale);
  const cell = root.querySelector<HTMLElement>(".cal .x");
  const at = cell && place(cell, root);
  return {
    cover: find("cover")[0]!,
    ring: find("ring")[0]!,
    gaps: find("gap"),
    day: at && { x: (at.x + at.width / 2) / scale, y: (at.y + at.height / 2) / scale },
    house: find("house")[0]!,
  };
}

const svg = (tag: string, attributes: Record<string, string>) => {
  const e = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [k, v] of Object.entries(attributes)) e.setAttribute(k, v);
  return e;
};

/** Nét vẽ chạy theo tay cuộn. `day` đổi thì nét khoanh lại ngày cưới. */
export function Line({ day }: { day: string }) {
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const root = canvas.parentElement!;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let scale = 1, drawn = 0, frame = 0, count = 0;
    let points: DOMPoint[] = [];
    let deepest: number[] = [];
    let pieces: { e: Element; shown: number }[] = [];
    let tip: Element | null = null;

    const paint = () => {
      pieces.forEach((p, i) => {
        const shown = Math.max(0, Math.min(1, (drawn - i * PIECE) / Math.min(PIECE, count - i * PIECE)));
        if (shown === p.shown) return;
        p.shown = shown;
        p.e.setAttribute("stroke-dashoffset", String(1 - shown));
        p.e.setAttribute("visibility", shown ? "visible" : "hidden");
      });
      const at = points[Math.round(drawn)]!;
      tip?.setAttribute("transform", `translate(${at.x} ${at.y})`);
    };

    const follow = () => {
      frame = 0;
      const reach = (innerHeight * 0.78 - root.getBoundingClientRect().top) / scale;
      const bottom = scrollY + innerHeight >= document.documentElement.scrollHeight - 4;
      const found = bottom ? -1 : deepest.findIndex((y) => y > reach);
      const target = found < 0 ? count : found;
      const left = target - drawn;
      if (Math.abs(left) <= 0.3) return;
      drawn = Math.abs(left) < 1 ? target : drawn + Math.sign(left) * Math.min(Math.abs(left), Math.max(2.5, Math.abs(left) * 0.05));
      paint();
      frame = requestAnimationFrame(follow);
    };
    const wake = () => {
      if (!calm) frame ||= requestAnimationFrame(follow);
    };

    const build = () => {
      if (!root.offsetWidth) return;
      const { width, draw } = frameOf(root);
      scale = root.offsetWidth / width;
      const height = root.offsetHeight / scale;
      canvas.setAttribute("viewBox", `0 0 ${width} ${height}`);
      canvas.style.height = `${root.offsetHeight}px`;
      points = [];
      for (const d of segments(draw(measure(root, scale)))) {
        const part = svg("path", { d }) as SVGPathElement;
        const length = part.getTotalLength();
        const steps = Math.max(1, Math.round(length / STEP));
        for (let i = points.length ? 1 : 0; i <= steps; i++) points.push(part.getPointAtLength((length * i) / steps));
      }
      count = points.length - 1;
      let low = 0;
      deepest = points.map((p) => (low = Math.max(low, p.y)));
      // Chia nhỏ để máy yếu chỉ phải vẽ lại một đoạn khi cuộn
      pieces = [];
      for (let i = 0; i < count; i += PIECE) {
        const d = `M${points.slice(i, i + PIECE + 1).map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join("L")}`;
        pieces.push({ e: svg("path", { d, pathLength: "1", "stroke-dasharray": "1 2", "stroke-dashoffset": "1", visibility: "hidden" }), shown: 0 });
      }
      tip = calm ? null : svg("path", { class: "tip", d: HEART });
      canvas.replaceChildren(...pieces.map((p) => p.e), ...(tip ? [tip] : []));
      drawn = calm ? count : Math.min(drawn, count);
      paint();
      wake();
    };

    const size = new ResizeObserver(build);
    size.observe(root);
    addEventListener("scroll", wake, { passive: true });
    return () => {
      size.disconnect();
      cancelAnimationFrame(frame);
      removeEventListener("scroll", wake);
    };
  }, [day]);

  return <svg ref={ref} aria-hidden="true" className="net" />;
}
