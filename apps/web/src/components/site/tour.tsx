import type { ReactNode } from "react";
import type { Stop } from "@web/lib/card-tour";

export type TourKey = Stop | "music";

const ICONS: Record<TourKey, ReactNode> = {
  open: <path d="M10 14.2a4 4 0 0 0 5.9.3l3-3a4 4 0 0 0-5.7-5.7l-1.4 1.4M14 9.8a4 4 0 0 0-5.9-.3l-3 3a4 4 0 0 0 5.7 5.7l1.4-1.4" />,
  family: <path d="M8.5 11a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4zM2.5 19.5c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5M15.5 4.9a3.2 3.2 0 0 1 0 5.8M17.3 14.4c2.5.6 4.2 2.5 4.2 5.1" />,
  day: <path d="M4 6h16v14H4zM4 10.5h16M8 3.5V7M16 3.5V7M12 17.6c-1.6-1-2.4-1.8-2.4-2.8 0-1.4 1.8-1.7 2.4-.5.6-1.2 2.4-.9 2.4.5 0 1-.8 1.8-2.4 2.8z" />,
  place: <path d="M12 21c4.3-4.2 6.5-7.6 6.5-10.6a6.5 6.5 0 0 0-13 0C5.5 13.4 7.7 16.8 12 21zM12 12.7a2.3 2.3 0 1 0 0-4.6 2.3 2.3 0 0 0 0 4.6z" />,
  album: <path d="M7.5 4H20v12.5H7.5zM4 7.5V20h12.5M7.5 14l3.7-3.8 3 3 2-2 3.8 3.8M15.7 7.8h.1" />,
  reply: <path d="M3.5 6h17v12.5h-17zM3.5 7l8.5 6.3L20.5 7" />,
  gift: <path d="M4 11h16v9.5H4zM3 7h18v4H3zM12 7v13.5M12 7c-1-3.3-5.3-4.3-5.3-1.8C6.7 6.7 9 7 12 7zM12 7c1-3.3 5.3-4.3 5.3-1.8C17.3 6.7 15 7 12 7z" />,
  music: <path d="M9 17.5V5.5l10.5-2v12M9 17.5a2.8 2.8 0 1 1-5.6 0 2.8 2.8 0 0 1 5.6 0zM19.5 15.5a2.8 2.8 0 1 1-5.6 0 2.8 2.8 0 0 1 5.6 0z" />,
};

/** Các phần của thiệp. Có `go` thì bấm được, thiệp trong khung cuộn tới phần đó. */
export function Tour({ album, music, now, go }: { album: number; music: string; now: TourKey | null; go: ((key: TourKey) => void) | null }) {
  const items: [TourKey, string, string][] = [
    ["open", "Gửi một link cho mọi người", "Muốn mời đích danh thì có link riêng"],
    ["family", "Hai bên gia đình", "Tên cô dâu, chú rể và bố mẹ"],
    ["day", "Lịch cưới", "Ngày dương, ngày âm, số ngày còn lại"],
    ["place", "Giờ lễ và đường đi", "Khách bấm là mở bản đồ"],
    ["album", "Album ảnh cưới", `Tối đa ${album} ảnh, dọc hay ngang`],
    ["reply", "Xác nhận tham dự", "Đến hay không, mấy người, kèm lời chúc"],
    ["gift", "Mừng cưới", "Số tài khoản và mã QR, bấm mới hiện"],
    ["music", "Nhạc nền", go ? `${music}. Bấm để nghe thử` : music],
  ];
  return (
    <section className="tham">
      <h2>Có gì trong thiệp</h2>
      {go && <p>Bấm vào một mục, thiệp bên cạnh sẽ cuộn tới đó.</p>}
      <ul>
        {items.map(([key, name, text]) => {
          const body = (
            <>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                {ICONS[key]}
              </svg>
              <span>
                <b>{name}</b>
                <small>{text}</small>
              </span>
            </>
          );
          return (
            <li key={key}>
              {go ? (
                <button type="button" aria-current={now === key ? "true" : undefined} onClick={() => go(key)}>
                  {body}
                </button>
              ) : (
                <div>{body}</div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
