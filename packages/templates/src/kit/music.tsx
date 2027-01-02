"use client";

import { useEffect, useRef, useState } from "react";

/** Nhạc chỉ tải và phát sau lần chạm đầu tiên của khách. Khách đã tắt thì không tự bật lại. */
export function Music({ src }: { src: string }) {
  const button = useRef<HTMLButtonElement>(null);
  const [playing, setPlaying] = useState(false);
  const [touched, setTouched] = useState(false);
  const [broken, setBroken] = useState(false);

  useEffect(() => {
    const audio = new Audio();
    audio.preload = "none";
    audio.loop = true;
    audio.src = src;
    let want: boolean | null = null;
    let resume = false;
    const play = () => {
      want = true;
      setTouched(true);
      audio.play().catch(() => {
        want = null; // trình duyệt chưa cho phát thì chờ lần chạm sau
      });
    };
    const label = () => setPlaying(!audio.paused);
    const failed = () => setBroken(true);
    const onClick = (e: MouseEvent) => {
      const target = e.target as Element;
      if (button.current?.contains(target)) {
        if (audio.paused) play();
        else {
          want = false;
          audio.pause();
        }
      } else if (want === null && !target.closest("a")) play();
    };
    const onVisibility = () => {
      if (document.hidden) {
        resume = !audio.paused;
        audio.pause();
      } else if (resume) {
        resume = false;
        play();
      }
    };
    audio.addEventListener("play", label);
    audio.addEventListener("pause", label);
    audio.addEventListener("error", failed);
    document.addEventListener("click", onClick);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("visibilitychange", onVisibility);
      audio.pause();
      audio.removeEventListener("error", failed);
      audio.removeAttribute("src");
    };
  }, [src]);

  if (broken) return null;
  return (
    <button ref={button} id="mus" type="button" className={playing ? "on" : touched ? "" : "new"} aria-label={playing ? "Tắt nhạc" : "Bật nhạc"}>
      <i />
      <i />
      <i />
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0a3 3 0 0 1 6 0M20 16a3 3 0 1 1-6 0a3 3 0 0 1 6 0" fill="none" stroke="currentColor" strokeWidth="2" />
      </svg>
    </button>
  );
}
