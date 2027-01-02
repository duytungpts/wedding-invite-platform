"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { currentStop, stopAt, type Stop } from "@web/lib/card-tour";
import { IPhone } from "../iphone";
import { Tour, type TourKey } from "./tour";

interface PhotoSet {
  id: string;
  name: string;
  /** Màu thiệp lấy từ bộ ảnh này. */
  dark: string;
  light: string;
}

const STOPS: Stop[] = ["open", "family", "day", "place", "album", "reply", "gift"];

/**
 * Thông tin mẫu bên trái, thiệp thật trong khung điện thoại bên phải. Bấm một phần thì thiệp cuộn tới đó,
 * bấm một kiểu ảnh thì thiệp và màu của trang đổi theo.
 * Màn hình hẹp chỉ hiện ảnh chụp trong khung: cuộn thiệp trong trang đang cuộn rất khó, nên mở thiệp kín màn hình.
 */
export function TryPhotos({ card, sets, start, still, album, music, ownColor, children }: { card: string; sets: PhotoSet[]; start: string; still: string; album: number; music: string; ownColor: boolean; children: ReactNode }) {
  const frame = useRef<HTMLIFrameElement>(null);
  /** Phần vừa bấm. Hai phần có thể nằm cùng một màn hình, khi đó dòng vừa bấm mới là dòng cần sáng. */
  const picked = useRef<Stop | null>(null);
  const [wide, setWide] = useState(false);
  const [set, setSet] = useState(start);
  const [now, setNow] = useState<TourKey | null>(null);
  const shown = sets.find((s) => s.id === set)!;

  useEffect(() => {
    const query = matchMedia("(min-width: 901px)");
    const read = () => setWide(query.matches);
    read();
    query.addEventListener("change", read);
    return () => query.removeEventListener("change", read);
  }, []);

  useEffect(() => {
    const el = frame.current;
    if (!wide || !el) return;
    let waiting = 0;
    let win: Window | null = null;
    let height = 0;
    let stops: [Stop, number][] = [];
    const read = () => {
      cancelAnimationFrame(waiting);
      waiting = requestAnimationFrame(() => {
        if (!win?.document.querySelector("#card")) return;
        // Đo lại khi thiệp đổi chiều cao, ví dụ lúc cảnh động dựng xong
        if (height !== win.document.documentElement.scrollHeight) {
          height = win.document.documentElement.scrollHeight;
          stops = STOPS.flatMap((s): [Stop, number][] => {
            const y = stopAt(win!, s);
            return y === null ? [] : [[s, y]];
          });
        }
        const at = currentStop(stops, win.scrollY, win.innerHeight);
        const where = new Map(stops);
        setNow(picked.current && at && where.get(picked.current) === where.get(at) ? picked.current : at);
      });
    };
    const begin = () => {
      win?.removeEventListener("scroll", read);
      win = el.contentWindow;
      win?.addEventListener("scroll", read, { passive: true });
      read();
    };
    el.addEventListener("load", begin);
    begin();
    return () => {
      cancelAnimationFrame(waiting);
      el.removeEventListener("load", begin);
      win?.removeEventListener("scroll", read);
    };
  }, [wide, set]);

  function go(key: TourKey) {
    const win = frame.current?.contentWindow;
    if (!win) return;
    if (key === "music") {
      win.document.querySelector<HTMLElement>("#mus")?.click();
      return;
    }
    const y = stopAt(win, key);
    if (y === null) return;
    picked.current = key;
    // Đã đứng sẵn ở đó thì thiệp không cuộn nữa, nên tự làm sáng dòng
    if (Math.abs(win.scrollY - y) < 2) setNow(key);
    win.scrollTo({ top: y, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }

  return (
    <div className="mau" style={{ "--dam": shown.dark, "--nhat": shown.light } as CSSProperties}>
      <div className="mau-dau">{children}</div>
      <div className="mau-khung">
        {wide ? (
          <IPhone src={`${card}?khung=1&anh=${set}`} title="Thiệp mẫu" frame={frame} />
        ) : (
          <a href={card}>
            <IPhone still={still} frame={frame} />
            <span className="btn">Mở thiệp mẫu</span>
          </a>
        )}
      </div>
      <div className="mau-than">
        <Tour album={album} music={music} now={now} go={wide ? go : null} />
        <section className="mau-anh">
          <h2>Thử với kiểu ảnh của hai bạn</h2>
          <p>{ownColor ? "Mẫu này giữ nguyên màu với mọi kiểu ảnh." : "Màu thiệp tự đổi theo ảnh."} Ảnh dưới đây là ảnh mẫu.</p>
          <ul>
            {sets.map((s) => (
              <li key={s.id}>
                <a
                  href={`${card}?anh=${s.id}`}
                  aria-current={wide && s.id === set ? "true" : undefined}
                  onClick={(e) => {
                    if (!wide || e.ctrlKey || e.metaKey || e.shiftKey) return;
                    e.preventDefault();
                    setSet(s.id);
                  }}
                >
                  <img src={`/mau-anh/${s.id}-bia.webp`} alt="" />
                  {s.name}
                </a>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
