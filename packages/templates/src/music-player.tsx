"use client";

export function MusicPlayer({ src, title }: { src: string; title: string }) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "0.35rem",
        padding: "0.85rem 1rem",
      }}
      data-testid="music-player"
    >
      <span style={{ fontSize: "0.8rem", opacity: 0.78 }}>♪ {title}</span>
      <audio
        controls
        preload="none"
        loop
        src={src}
        style={{ height: 34, maxWidth: 280, width: "100%" }}
      />
    </div>
  );
}
