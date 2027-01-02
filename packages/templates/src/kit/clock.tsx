"use client";

import { useEffect, useState } from "react";
import { two } from "./parts";

/** Đếm ngược tới giờ lễ. Trước khi chạy được, và khi đã tới giờ, thì hiện dòng chữ `text`. */
export function Clock({ at, text }: { at: string | null; text: string }) {
  const [left, setLeft] = useState(0);

  useEffect(() => {
    if (!at) return;
    const tick = () => setLeft(Math.max(0, Math.floor((Date.parse(at) - Date.now()) / 1000)));
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [at]);

  if (!left) return <p className="con">{text}</p>;
  const parts: [string, string][] = [
    [String(Math.floor(left / 86_400)), "ngày"],
    [two(Math.floor(left / 3600) % 24), "giờ"],
    [two(Math.floor(left / 60) % 60), "phút"],
    [two(left % 60), "giây"],
  ];
  return (
    <div className="dem" role="timer" aria-label="Thời gian còn lại">
      {parts.map(([n, unit]) => (
        <div key={unit}>
          <b>{n}</b>
          <span>{unit}</span>
        </div>
      ))}
    </div>
  );
}
