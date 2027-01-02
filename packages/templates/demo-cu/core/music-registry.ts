export interface MusicTrack {
  key: string;
  title: string;
  durationSec: number;
}

export const MUSIC_REGISTRY: readonly MusicTrack[] = [
  { key: "piano-romance.mp3", title: "Piano Lãng Mạn", durationSec: 4 },
  { key: "acoustic-breeze.mp3", title: "Gió Chiều Acoustic", durationSec: 4 },
  { key: "string-serenade.mp3", title: "Khúc Nhạc Dây Dịu Êm", durationSec: 4 },
  { key: "red-vow.mp3", title: "Lời Hẹn Đỏ Son", durationSec: 48 },
] as const;

export function getMusicTrack(key: string | null | undefined): MusicTrack | null {
  if (!key) return null;
  return MUSIC_REGISTRY.find((t) => t.key === key) ?? null;
}
