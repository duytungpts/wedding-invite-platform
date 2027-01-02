"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const PAGES = [
  ["/admin", "Thiệp", "M3 6h18v13H3zM3 7l9 7 9-7", /^\/admin($|\/invitations)/],
  ["/admin/khach-hoi", "Khách hỏi", "M4 4h16v12H10l-5 4v-4H4zM8 9h8M8 12h5", /^\/admin\/khach-hoi/],
  ["/admin/bao-cao", "Báo cáo", "M4 20h16M7 20v-7M12 20V5M17 20v-10", /^\/admin\/bao-cao/],
  ["/admin/templates", "Mẫu thiệp", "M4 4h7v9H4zM13 4h7v5h-7zM13 11h7v9h-7zM4 15h7v5H4z", /^\/admin\/(templates|store)/],
  ["/admin/site/home", "Website", "M3 5h18v14H3zM3 9h18M6 7h.01M9 7h.01", /^\/admin\/site/],
  ["/admin/settings", "Cài đặt", "M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4", /^\/admin\/settings/],
] as const;

const Icon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d={d} />
  </svg>
);

export function AdminNav({ studio }: { studio: string }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);
  return (
    <nav className={open ? "side open" : "side"} aria-label="Quản trị">
      <div className="side-dau">
        <strong>{studio}</strong>
        <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? "Đóng" : "Menu"}
        </button>
      </div>
      <div className="side-muc">
        {PAGES.map(([href, label, icon, here]) => (
          <Link key={href} href={href} aria-current={here.test(path) ? "page" : undefined}>
            <Icon d={icon} />
            {label}
          </Link>
        ))}
        <div className="side-cuoi">
          <a href="/" target="_blank" rel="noopener">
            <Icon d="M10 5H5v14h14v-5M14 4h6v6M20 4l-9 9" />
            Xem website
          </a>
          <form action="/api/admin/logout" method="post">
            <button type="submit">
              <Icon d="M10 4H5v16h5M14 8l4 4-4 4M18 12H9" />
              Đăng xuất
            </button>
          </form>
        </div>
      </div>
    </nav>
  );
}
