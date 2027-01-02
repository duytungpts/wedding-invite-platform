"use client";

import { useEffect, useRef, useState } from "react";
import type { PublishProblem } from "@wedding/core/client";

// Cột cuối: tên trường bắt đầu bằng gì thì lỗi thuộc mục đó
const PARTS = [
  ["muc-mau", "Mẫu và màu", null],
  ["muc-anh", "Ảnh", "cover"],
  ["muc-doi", "Cô dâu chú rể", "couple"],
  ["muc-le", "Buổi lễ", "events"],
  ["muc-loi", "Lời mời", null],
  ["muc-chuyen", "Chuyện tình", null],
  ["muc-bocuc", "Bố cục", null],
  ["muc-kieu", "Kiểu chữ", null],
  ["muc-nhac", "Nhạc", null],
  ["muc-mung", "Mừng cưới", "gift"],
  ["muc-hien", "Hiện trên thiệp", null],
  ["muc-soat", "Gửi soát", null],
] as const;
/** Chỉ mẫu dựng theo phần mới có. */
const BY_SECTION = ["muc-chuyen", "muc-bocuc", "muc-kieu"];

/** Mục lục của màn hình soạn: nhảy tới từng phần, chấm đỏ ở phần còn thiếu để xuất bản. */
export function SectionNav({ problems, bySection }: { problems: PublishProblem[]; bySection: boolean }) {
  const parts = bySection ? PARTS : PARTS.filter(([id]) => !BY_SECTION.includes(id));
  const [here, setHere] = useState<string>(PARTS[0][0]);
  const bar = useRef<HTMLElement>(null);

  useEffect(() => {
    const on = () => {
      const line = bar.current!.getBoundingClientRect().bottom + 40;
      const passed = PARTS.filter(([id]) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) <= line);
      const end = innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
      setHere((end ? PARTS.at(-1)! : (passed.at(-1) ?? PARTS[0]))[0]);
    };
    on();
    addEventListener("scroll", on, { passive: true });
    return () => removeEventListener("scroll", on);
  }, []);

  // Trên màn hình hẹp thanh này cuộn ngang, giữ mục đang xem trong tầm mắt
  useEffect(() => {
    const link = bar.current!.querySelector<HTMLElement>("[aria-current]");
    if (link) bar.current!.scrollTo({ left: link.offsetLeft - 24 });
  }, [here]);

  return (
    <nav className="muc" aria-label="Các phần của thiệp" ref={bar}>
      {parts.map(([id, label, field]) => {
        const missing = field ? problems.filter((p) => p.field.startsWith(field)).length : 0;
        return (
          <a key={id} href={`#${id}`} aria-current={id === here ? "true" : undefined}>
            {label}
            {missing > 0 && <i role="img" aria-label={`còn thiếu ${missing} chỗ`} />}
          </a>
        );
      })}
    </nav>
  );
}
