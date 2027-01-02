"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

// Trang chủ nằm ở tên hoặc logo studio, để menu vừa một dòng trên điện thoại
const PAGES = [
  ["/mau-thiep", "Mẫu thiệp"],
  ["/cap-doi", "Cặp đôi"],
  ["/bang-gia", "Bảng giá"],
  ["/lien-he", "Liên hệ"],
] as const;

export function SiteNav() {
  const path = usePathname();
  return (
    <nav aria-label="Website">
      {PAGES.map(([href, label]) => (
        <Link key={href} href={href} aria-current={path === href ? "page" : undefined}>
          {label}
        </Link>
      ))}
    </nav>
  );
}
