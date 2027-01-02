"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function NavLinks({ waiting }: { waiting: number }) {
  const path = usePathname();
  const links = [
    ["/", "Đại lý", path === "/" || path.startsWith("/agencies")],
    ["/templates", "Mẫu thiệp", path.startsWith("/templates")],
    ["/orders", waiting ? `Đơn mua (${waiting})` : "Đơn mua", path.startsWith("/orders")],
  ] as const;
  return links.map(([href, label, on]) => (
    <Link key={href} href={href} aria-current={on ? "page" : undefined}>
      {label}
    </Link>
  ));
}
