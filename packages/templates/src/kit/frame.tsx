import type { CSSProperties, ReactNode } from "react";
import type { CardView } from "@wedding/core/client";
import { CardRuntime } from "./runtime";
import type { ReplyProps } from "./types";
import "./card.css";

// Bật chuyển động trước khi trang hiện ra để chữ không nháy.
// Sau 4 giây mà chương trình chưa chạy (mạng yếu) thì hiện hết nội dung.
const START = `(function(s){var r=s.parentNode;if(matchMedia("(prefers-reduced-motion:reduce)").matches)return;r.classList.add("live");setTimeout(function(){r.dataset.ready||r.classList.remove("live")},4000)})(document.currentScript)`;

const PAPERS = 34;

export function CardFrame({ card, version, wide = false, children, ...reply }: ReplyProps & { card: CardView; version: string; /** Mẫu có bố cục máy tính riêng. */ wide?: boolean; children: ReactNode }) {
  const colors = { "--c": card.colors.dark, "--p": card.colors.light, "--m": card.colors.mid } as CSSProperties;
  return (
    <div className={card.look ? "thiep rong" : wide ? "thiep rong-may" : "thiep"} style={colors} suppressHydrationWarning>
      <script dangerouslySetInnerHTML={{ __html: START }} />
      {/* Ảnh bìa nhỏ nhất, làm mờ ở hai bên thiệp hẹp. Đặt bằng CSS để điện thoại không tải. */}
      {!card.look && <div className="ria" aria-hidden="true" style={card.cover ? ({ "--bia": `url("${card.cover.srcSet.split(" ")[0]}")` } as CSSProperties) : undefined} />}
      <main id="card">
        <div className="fall paper" aria-hidden="true">
          <div>
            {Array.from({ length: PAPERS }, (_, i) => (
              <i
                key={i}
                style={{ "--x": `${((i * 61.8 + 4) % 96).toFixed(1)}%`, "--w": `${8 + (i % 4) * 3}px`, "--t": `${2.6 + (i % 5) * 0.5}s`, "--dl": `${((i % 9) * 0.13).toFixed(2)}s` } as CSSProperties}
              >
                <b />
              </i>
            ))}
          </div>
        </div>
        {children}
      </main>
      <CardRuntime {...reply} studio={card.studio?.name ?? null} music={card.music} version={version} />
    </div>
  );
}
