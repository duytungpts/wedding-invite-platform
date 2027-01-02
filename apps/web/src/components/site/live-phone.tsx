"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { IPhone } from "../iphone";

/** Điểm ảnh mỗi giây. */
const SPEED = 45;
/** Dừng ở đầu và cuối thiệp bao lâu, tính bằng mili giây. */
const REST = 3000;

/** iPhone ở đầu trang chủ: thiệp thật tự cuộn chậm, rê chuột thì dừng, bấm vào thì sang trang mẫu. */
export function LivePhone({ id, name }: { id: string; name: string }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const hovered = useRef(false);
  const [wide, setWide] = useState(false);

  useEffect(() => {
    const query = matchMedia("(min-width: 901px)");
    const read = () => setWide(query.matches);
    read();
    query.addEventListener("change", read);
    return () => query.removeEventListener("change", read);
  }, []);

  useEffect(() => {
    if (!wide || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let waiting = 0;
    let last = performance.now();
    let restUntil = last + REST;
    let y = 0;
    const step = (now: number) => {
      waiting = requestAnimationFrame(step);
      const passed = Math.min(now - last, 100);
      last = now;
      const el = frame.current;
      const win = el?.contentWindow;
      const page = win?.document.querySelector("#card") && win.document.documentElement;
      if (!el || !win || !page || hovered.current || now < restUntil || el.getBoundingClientRect().bottom < 0) return;
      const end = page.scrollHeight - win.innerHeight;
      if (y >= end) {
        y = 0;
        restUntil = now + REST;
      } else {
        y = Math.min(end, y + (SPEED * passed) / 1000);
        if (y === end) restUntil = now + REST;
      }
      win.scrollTo({ top: y, behavior: "instant" });
    };
    waiting = requestAnimationFrame(step);
    return () => cancelAnimationFrame(waiting);
  }, [wide]);

  const still = `/templates/${id}-dai.webp`;
  return (
    <div className="may" onPointerEnter={() => (hovered.current = true)} onPointerLeave={() => (hovered.current = false)}>
      <div inert>{wide ? <IPhone src={`/mau-thiep/${id}/thiep?khung=1`} title="Thiệp mẫu" frame={frame} /> : <IPhone still={still} frame={frame} />}</div>
      <Link href={`/mau-thiep/${id}`} aria-label={`Xem mẫu ${name}`} />
    </div>
  );
}
