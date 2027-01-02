"use client";

import { useRef, useState } from "react";
import type { MusicTrack } from "@wedding/core";

export function RedVowMusic({ track }: { track: MusicTrack }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState(false);

  return (
    <div className="rv-music">
      <audio ref={audio} src={`/music/${track.key}`} loop preload="none"
        onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)} />
      <button type="button" aria-label={`${playing ? "Tắt" : "Bật"} nhạc ${track.title}`} aria-pressed={playing}
        onClick={() => {
          setError(false);
          if (playing) audio.current?.pause();
          else void audio.current?.play().catch(() => setError(true));
        }}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
          <path d="M9 18V5l11-2v13M9 9l11-2" />
          <ellipse cx="6" cy="18" rx="3" ry="2.5" />
          <ellipse cx="17" cy="16" rx="3" ry="2.5" />
          {!playing && <path d="M3 2l19 20" />}
        </svg>
      </button>
      {error && <span role="alert">Không thể phát nhạc</span>}
    </div>
  );
}
