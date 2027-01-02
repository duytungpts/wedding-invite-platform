import type { CSSProperties, ReactNode } from "react";
import type { SectionId } from "@wedding/core/client";
import { Happiness } from "../thu-son/thu-son";

// Hình trang trí của mười mẫu, tất cả tự vẽ bằng SVG nên không vướng bản quyền. Màu lấy từ biến màu của mẫu.

const r1 = (n: number) => Math.round(n * 10) / 10;

const Svg = ({ box, c, children }: { box: string; c: string; children: ReactNode }) => (
  <svg viewBox={box} className={`orn ${c}`} aria-hidden="true">
    {children}
  </svg>
);

const leaf = (len: number, wide: number) => `M0 0Q${r1(len * 0.45)} ${-wide} ${len} 0Q${r1(len * 0.45)} ${wide} 0 0Z`;

/** Cành lá cong từ gốc dưới lên. `olive` thì lá hẹp, có quả. */
export function Branch({ c, olive = false, count = 9 }: { c: string; olive?: boolean; count?: number }) {
  const at = (t: number) => [30 + 70 * t * t, 290 - 270 * t] as const;
  return (
    <Svg box="0 0 140 300" c={`canh ${c}`}>
      <path className="net" pathLength="1" d="M30 290Q32 150 100 20" fill="none" stroke="currentColor" strokeWidth="1.4" />
      {Array.from({ length: count }, (_, i) => {
        const t = 0.12 + (i / (count - 1)) * 0.88;
        const [x, y] = at(t);
        const len = (olive ? 34 : 44) * (1 - t * 0.45);
        const tilt = -78 + t * 22;
        return (
          <g key={i} transform={`translate(${r1(x)} ${r1(y)})`}>
            <path className="la" d={leaf(r1(len), olive ? 5 : 11)} transform={`rotate(${r1(tilt - 48)})`} style={{ "--i": i } as CSSProperties} />
            <path className="la b" d={leaf(r1(len), olive ? 5 : 11)} transform={`rotate(${r1(tilt + 52)})`} style={{ "--i": i } as CSSProperties} />
            {olive && i % 3 === 1 && <ellipse className="qua" cx="9" cy="6" rx="5" ry="6.5" />}
          </g>
        );
      })}
    </Svg>
  );
}

/** Hoa màu nước: nhiều lớp cánh trong suốt chồng lên nhau. */
function Bloom({ x, y, r, turn = 0, soft = false }: { x: number; y: number; r: number; turn?: number; soft?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn})`} className={soft ? "hoa nhat" : "hoa"}>
      {[1, 0.74, 0.46].flatMap((k, layer) =>
        Array.from({ length: 6 - layer }, (_, i) => {
          const a = (360 / (6 - layer)) * i + layer * 31;
          const s = r * k * (1 + 0.12 * Math.sin(i * 2.4 + layer));
          return <path key={`${layer}-${i}`} transform={`rotate(${r1(a)})`} d={`M0 0C${r1(-s * 0.62)} ${r1(-s * 0.3)} ${r1(-s * 0.5)} ${r1(-s * 1.04)} ${r1(s * 0.04)} ${r1(-s * 0.94)}C${r1(s * 0.56)} ${r1(-s * 1.06)} ${r1(s * 0.6)} ${r1(-s * 0.26)} 0 0Z`} />;
        }),
      )}
      <circle r={r1(r * 0.13)} className="nhuy" />
    </g>
  );
}

const Sprig = ({ x, y, turn, k = 1 }: { x: number; y: number; turn: number; k?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${k})`} className="nhanh">
    <path d="M0 0Q34 -8 74 0" fill="none" />
    {[14, 30, 46, 60, 72].map((d, i) => (
      <path key={d} d={leaf(24, 7)} transform={`translate(${d} ${-4 + i * 0.6}) rotate(${i % 2 ? 42 : -46})`} />
    ))}
  </g>
);

/** Chùm hoa góc. */
const Posy = ({ c }: { c: string }) => (
  <Svg box="0 0 260 220" c={`chum ${c}`}>
    <Sprig x={120} y={120} turn={-28} k={1.5} />
    <Sprig x={110} y={130} turn={38} k={1.3} />
    <Sprig x={100} y={90} turn={-110} k={1.1} />
    <Bloom x={84} y={104} r={70} />
    <Bloom x={160} y={74} r={44} turn={20} soft />
    <Bloom x={136} y={156} r={38} turn={50} />
    <Bloom x={38} y={42} r={30} turn={80} soft />
  </Svg>
);

const initial = (name: string) => name.trim().split(/\s+/).at(-1)!.charAt(0).toUpperCase();

/** Chữ lồng từ chữ cái đầu của tên. */
export const Monogram = ({ bride, groom }: { bride: string; groom: string }) => (
  <Svg box="0 0 200 200" c="long">
    <circle cx="100" cy="100" r="92" fill="none" stroke="currentColor" strokeWidth="1" />
    <circle cx="100" cy="100" r="86" fill="none" stroke="currentColor" strokeWidth=".6" />
    <path d="M100 52V148" stroke="currentColor" strokeWidth=".8" />
    <text x="66" y="118" textAnchor="middle">{initial(bride)}</text>
    <text x="134" y="118" textAnchor="middle">{initial(groom)}</text>
  </Svg>
);

const Rule = () => (
  <Svg box="0 0 240 20" c="ke">
    <path className="net" pathLength="1" d="M120 10H6M120 10H234" stroke="currentColor" strokeWidth="1" />
    <path d="M120 3l7 7-7 7-7-7z" fill="currentColor" />
  </Svg>
);

const Cloud = ({ c }: { c: string }) => (
  <Svg box="0 0 220 90" c={`may ${c}`}>
    <g fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
      <path d="M8 78H206c10 0 10-16-2-16h-22c20-4 20-34-4-34-10 0-16 6-17 13 0-22-18-34-37-34-20 0-36 14-36 33-4-8-12-12-20-12-22 0-24 30-4 34H26" />
      <path d="M124 20c-12 0-20 8-20 18s8 16 16 15 11-12 3-15" />
      <path d="M180 40c-8 0-10 12-2 14M70 42c8-1 12 10 4 13" />
    </g>
  </Svg>
);

const Lotus = ({ c = "" }: { c?: string }) => (
  <Svg box="0 0 200 100" c={`sen ${c}`}>
    <g fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
      <path d="M100 8c20 20 24 52 0 78-24-26-20-58 0-78z" />
      <path d="M78 30C56 30 46 44 50 62c4 14 24 24 50 24M122 30c22 0 32 14 28 32-4 14-24 24-50 24" />
      <path d="M50 50C30 46 16 56 14 66c14 16 46 22 86 20M150 50c20-4 34 6 36 16-14 16-46 22-86 20" />
    </g>
  </Svg>
);

const Sun = () => (
  <Svg box="0 0 200 200" c="nang">
    <circle cx="100" cy="100" r="40" fill="currentColor" />
    {Array.from({ length: 24 }, (_, i) => (
      <path key={i} d={i % 2 ? "M100 50V24" : "M100 50V10"} stroke="currentColor" strokeWidth="3" strokeLinecap="round" transform={`rotate(${i * 15} 100 100)`} />
    ))}
  </Svg>
);

/** Hàng gạch hoa Địa Trung Hải. */
const Tiles = ({ name }: { name: string }) => (
  <svg className="orn gach" aria-hidden="true">
    <defs>
      <pattern id={`gach-${name}`} width="48" height="48" patternUnits="userSpaceOnUse">
        <path d="M0 0H48V48H0Z" className="g0" />
        <path d="M24 2Q30 18 46 24Q30 30 24 46Q18 30 2 24Q18 18 24 2Z" className="g1" />
        <circle cx="24" cy="24" r="6" className="g2" />
        <path d="M0 0H12A12 12 0 0 1 0 12ZM48 0V12A12 12 0 0 1 36 0ZM0 48V36A12 12 0 0 1 12 48ZM48 48H36A12 12 0 0 1 48 36Z" className="g2" />
      </pattern>
    </defs>
    <rect width="100%" height="48" fill={`url(#gach-${name})`} />
  </svg>
);

/** Dấu bưu điện có ngày cưới. */
export const Postmark = ({ text }: { text: string }) => (
  <Svg box="0 0 220 130" c="dau">
    <g fill="none" stroke="currentColor" strokeWidth="2.4">
      <circle cx="65" cy="65" r="56" />
      <circle cx="65" cy="65" r="38" />
      <path d="M118 34q12-8 24 0t24 0 24 0 24 0M122 54q12-8 24 0t24 0 24 0 22 0M122 74q12-8 24 0t24 0 24 0 22 0M118 94q12-8 24 0t24 0 24 0 24 0" />
    </g>
    <text x="65" y="71" textAnchor="middle">{text}</text>
  </Svg>
);

export interface Art {
  /** Dòng nhỏ ở phần mở đầu. */
  kicker: string;
  titles: Partial<Record<SectionId, string>>;
  hero?: ReactNode;
  /** Nằm trên tiêu đề của các phần có tiêu đề. */
  divider?: ReactNode;
  /** Trang trí của riêng một phần. */
  at?: Partial<Record<SectionId, ReactNode>>;
}

export const TITLES: Record<Exclude<SectionId, "hero">, string> = {
  invite: "Trân trọng kính mời",
  couple: "Cô dâu và chú rể",
  story: "Chuyện chúng mình",
  gallery: "Ảnh cưới",
  day: "Ngày cưới",
  schedule: "Chương trình",
  place: "Địa điểm",
  rsvp: "Xác nhận tham dự",
  wishes: "Lời chúc",
  gift: "Mừng cưới",
  thanks: "Cảm ơn bạn",
};

const corners = (
  <>
    <Posy c="tl" />
    <Posy c="br" />
  </>
);
const sides = (
  <>
    <Branch c="l" />
    <Branch c="r" />
  </>
);

/** Quạt nan xoè, nét mảnh kiểu nhãn rượu champagne. */
const Fan = ({ at }: { at: string }) => (
  <svg className={`quat ${at}`} viewBox="-200 -200 400 202" aria-hidden="true">
    {Array.from({ length: 25 }, (_, i) => {
      const a = (Math.PI * i) / 24;
      const from = i % 2 ? 96 : 60;
      return <path key={i} pathLength={1} d={`M${(-Math.cos(a) * from).toFixed(1)} ${(-Math.sin(a) * from).toFixed(1)}L${(-Math.cos(a) * 190).toFixed(1)} ${(-Math.sin(a) * 190).toFixed(1)}`} />;
    })}
    {[48, 60, 190, 197].map((r) => (
      <path key={r} pathLength={1} d={`M${-r} 0A${r} ${r} 0 0 1 ${r} 0`} />
    ))}
  </svg>
);

export const ART: Record<string, Art> = {
  "eternal-champagne": { kicker: "Lễ cưới của", titles: {}, divider: <Rule />, at: { invite: <Fan at="duoi" />, day: <Fan at="tren" />, thanks: <Fan at="duoi" /> } },
  "seoul-in-love": {
    kicker: "Chúng mình cưới nhau",
    titles: { invite: "Gửi bạn", story: "Từ ngày gặp nhau", couple: "Hai đứa mình", gallery: "Những ngày bên nhau", day: "Hẹn bạn hôm ấy", thanks: "Cảm ơn bạn nhiều" },
  },
  "wedding-editorial": {
    kicker: "Số đặc biệt ngày cưới",
    titles: { couple: "Hai nhân vật", invite: "Lời mời", gallery: "Bộ ảnh", story: "Câu chuyện", rsvp: "Xác nhận tham dự", thanks: "Trang cuối" },
  },
  "hy-su": {
    kicker: "Trân trọng báo tin",
    titles: { invite: "Lễ cưới của hai nhà", schedule: "Nghi lễ", couple: "Tân lang, tân nương", day: "Ngày lành", thanks: "Trân trọng cảm ơn" },
    hero: (
      <>
        <Cloud c="tl" />
        <Cloud c="br" />
      </>
    ),
    divider: <Lotus />,
    at: { thanks: <Happiness />, rsvp: <Lotus c="lon" /> },
  },
  "secret-garden": {
    kicker: "Mời bạn đến chung vui",
    titles: { invite: "Thân mời bạn", gallery: "Những khung hình" },
    hero: sides,
    at: { invite: sides, rsvp: sides, thanks: sides },
  },
  "la-vie-en-rose": {
    kicker: "Ngày hoa nở của chúng mình",
    titles: { invite: "Thương mời bạn", story: "Chuyện tình mình", gallery: "Khoảnh khắc", thanks: "Thương gửi lời cảm ơn" },
    hero: corners,
    at: { invite: corners, day: <Posy c="giua" />, rsvp: corners, thanks: <Posy c="giua" /> },
  },
  "little-film": {
    kicker: "Một bộ phim của",
    titles: { story: "Chuyện phim", couple: "Diễn viên chính", invite: "Thư mời công chiếu", gallery: "Cảnh quay", day: "Ngày công chiếu", rsvp: "Xác nhận tham dự", thanks: "Cảm ơn bạn đã xem" },
  },
  "love-gazette": {
    kicker: "Tin vui trong ngày",
    titles: { invite: "Cáo thị", story: "Chuyện tình qua ảnh", couple: "Nhân vật trong tin", schedule: "Thông báo giờ lễ", gallery: "Phóng sự ảnh", wishes: "Thư bạn đọc", rsvp: "Xác nhận tham dự", thanks: "Lời cuối trang" },
  },
  "mediterranean-summer": {
    kicker: "Một ngày đầy nắng",
    titles: { invite: "Mời bạn đến", place: "Nơi chúng mình đợi bạn", schedule: "Lịch trình", gallery: "Những khung hình nắng" },
    hero: (
      <>
        <Sun />
        <Branch c="l" olive />
        <Branch c="r" olive />
      </>
    ),
    at: { day: <Tiles name="ngay" />, rsvp: <Tiles name="hen" />, thanks: <Sun /> },
  },
  "white-symphony": { kicker: "Thiệp cưới", titles: { invite: "Lời mời", gallery: "Ảnh", couple: "Hai người", thanks: "Cảm ơn" } },
};
