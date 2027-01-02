"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { IPhone } from "./iphone";

/**
 * Xem thiệp theo máy, dùng cho mọi mẫu. Trên màn hình rộng, chưa chọn Máy tính thì thiệp nằm trong khung iPhone.
 * Trên điện thoại luôn là thiệp kín màn hình. `src` là bản thiệp đặt trong khung.
 */
export function DeviceView({ src, desktop, children }: { src: string; desktop: boolean; children: ReactNode }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [wide, setWide] = useState(false);
  useEffect(() => {
    const query = matchMedia("(min-width: 901px)");
    const read = () => setWide(query.matches);
    read();
    query.addEventListener("change", read);
    return () => query.removeEventListener("change", read);
  }, []);
  if (desktop || !wide) return children;
  return (
    <div className="xem-dt">
      <IPhone src={src} title="Thiệp trên điện thoại" frame={frame} />
    </div>
  );
}

/** Là link chứ không đổi tại chỗ, để thiệp tải lại từ đầu và phát đủ hiệu ứng. */
export function DeviceSwitch({ phone, wide, desktop }: { phone: string; wide: string; desktop: boolean }) {
  return (
    <nav className={desktop ? "doi-may" : "doi-may dt"} aria-label="Xem trên">
      <a href={phone} aria-current={!desktop || undefined}>
        Điện thoại
      </a>
      <a href={wide} aria-current={desktop || undefined}>
        Máy tính
      </a>
    </nav>
  );
}
