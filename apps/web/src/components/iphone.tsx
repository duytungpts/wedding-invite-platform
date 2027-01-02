"use client";

import { useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";

/** Màu chữ của thanh trạng thái và thanh Home đổi theo nền bên dưới, như trên máy thật. */
interface Tint {
  top: string;
  topDark: boolean;
  bottomDark: boolean;
}

const WHITE: Tint = { top: "#fff", topDark: false, bottomDark: false };

/** Đổi mọi cách viết màu CSS về điểm ảnh để biết sáng hay tối. */
function isDark(color: string): boolean {
  const ctx = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data as unknown as [number, number, number];
  return r * 0.299 + g * 0.587 + b * 0.114 < 140;
}

function colorAt(doc: Document, y: number): string {
  for (const el of doc.elementsFromPoint(doc.documentElement.clientWidth / 2, y)) {
    const color = getComputedStyle(el).backgroundColor;
    if (color !== "transparent" && !/(, |\/ )0\)$/.test(color)) return color;
  }
  return "#fff";
}

type Props = { frame: RefObject<HTMLIFrameElement | null> } & ({ src: string; title: string; still?: undefined } | { still: string; src?: undefined; title?: undefined });

/**
 * Khung iPhone 15 Pro Max dùng chung cho website và màn hình quản trị. `src` là trang thật, cuộn được.
 * Không có `src` thì hiện ảnh chụp `still`, dùng cho màn hình hẹp.
 */
export function IPhone({ src, title, still, frame }: Props) {
  const picture = useRef<HTMLImageElement>(null);
  const [tint, setTint] = useState(WHITE);

  // Khung có thể tải xong trước khi React gắn sự kiện, nên vừa nghe load vừa kiểm tra ngay
  useEffect(() => {
    const el = frame.current;
    if (!src || !el) return;
    let waiting = 0;
    let win: Window | null = null;
    // Màn hình soạn thay nội dung thiệp mà không tải lại khung
    const changes = new MutationObserver(() => read());
    const read = () => {
      cancelAnimationFrame(waiting);
      waiting = requestAnimationFrame(() => {
        const doc = el.contentDocument;
        if (!doc?.querySelector("#card, .site")) return;
        const top = colorAt(doc, 2);
        setTint({ top, topDark: isDark(top), bottomDark: isDark(colorAt(doc, doc.documentElement.clientHeight - 10)) });
      });
    };
    const start = () => {
      win?.removeEventListener("scroll", read);
      win = el.contentWindow;
      win?.addEventListener("scroll", read, { passive: true });
      const doc = el.contentDocument;
      if (doc?.body) {
        doc.documentElement.style.scrollbarWidth = "none";
        changes.disconnect();
        changes.observe(doc.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["style", "class"] });
      }
      read();
    };
    el.addEventListener("load", start);
    start();
    return () => {
      cancelAnimationFrame(waiting);
      changes.disconnect();
      el.removeEventListener("load", start);
      win?.removeEventListener("scroll", read);
    };
  }, [src, frame]);

  useEffect(() => {
    const img = picture.current;
    if (src || !img) return;
    const read = () => {
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 1;
      const ctx = canvas.getContext("2d")!;
      ctx.drawImage(img, img.naturalWidth / 2, 2, 1, 1, 0, 0, 1, 1);
      const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
      const top = `rgb(${r}, ${g}, ${b})`;
      setTint({ top, topDark: isDark(top), bottomDark: false });
    };
    if (img.complete && img.naturalWidth) read();
    img.addEventListener("load", read);
    return () => img.removeEventListener("load", read);
  }, [src]);

  return (
    <div className="ip">
      <div className="ip-may" style={{ "--tren": tint.top } as CSSProperties}>
        <i className="ip-nut hd" />
        <i className="ip-nut to" />
        <i className="ip-nut nho" />
        <i className="ip-nut nguon" />
        <div className="ip-man">
          <div className={tint.topDark ? "ip-tt toi" : "ip-tt"} aria-hidden="true">
            <b>9:41</b>
            <Signals />
          </div>
          {src ? <iframe key={src} ref={frame} src={src} title={title} /> : <img ref={picture} src={still} alt="" />}
          <i className="ip-dao" />
          <i className={tint.bottomDark ? "ip-home toi" : "ip-home"} />
        </div>
      </div>
    </div>
  );
}

/** Sóng, Wi-Fi và pin. */
function Signals() {
  return (
    <svg width="78" height="14" viewBox="0 0 78 14" fill="currentColor">
      <rect x="0" y="8.5" width="3.2" height="4.5" rx="1" />
      <rect x="5" y="6" width="3.2" height="7" rx="1" />
      <rect x="10" y="3.2" width="3.2" height="9.8" rx="1" />
      <rect x="15" y="0.4" width="3.2" height="12.6" rx="1" />
      <g fill="none" stroke="currentColor" strokeWidth="2.3">
        <path d="M25.6 4.9a10.6 10.6 0 0 1 14.8 0" />
        <path d="M28.5 8a6.5 6.5 0 0 1 9 0" />
      </g>
      <path d="M33 13.2l-2.3-2.5a3.3 3.3 0 0 1 4.6 0z" />
      <rect x="47.5" y="0.6" width="25" height="12.2" rx="3.9" fill="none" stroke="currentColor" opacity=".4" />
      <rect x="49.3" y="2.4" width="21.4" height="8.6" rx="2.4" />
      <path d="M74 4.6v4.2a2.3 2.3 0 0 0 0-4.2z" opacity=".45" />
    </svg>
  );
}
