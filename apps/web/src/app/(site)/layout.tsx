import Link from "next/link";
import { getContainer } from "@web/composition";
import "../admin-v2.css";

export const dynamic = "force-dynamic";

const NAV_ITEMS = [
  { href: "/", label: "Trang chủ" },
  { href: "/mau-thiep", label: "Mẫu thiệp" },
  { href: "/cap-doi", label: "Cặp đôi" },
  { href: "/bang-gia", label: "Bảng giá" },
  { href: "/lien-he", label: "Liên hệ" },
];

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const container = getContainer();
  const profile = await container.agencyProfile.get().catch(() => null);
  const agencyName = profile?.name ?? "Studio Thiệp Cưới";

  return (
    <div className="min-h-screen flex flex-col bg-wed-paper text-wed-ink font-sans">
      <header className="border-b border-wed-line bg-white/90 backdrop-blur sticky top-0 z-20">
        <div className="max-w-5xl mx-auto px-5 py-4 flex flex-wrap items-center justify-between gap-4">
          <Link href="/" className="text-lg font-bold tracking-tight text-wed-accent no-underline">
            {agencyName}
          </Link>
          <nav className="flex flex-wrap items-center gap-5 text-sm font-medium">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-wed-ink hover:text-wed-accent transition-colors no-underline"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>
      <main className="flex-1 max-w-5xl w-full mx-auto px-5 py-10">{children}</main>
      <footer className="border-t border-wed-line bg-white py-6 text-sm text-wed-muted">
        <div className="max-w-5xl mx-auto px-5 flex flex-wrap items-center justify-between gap-3">
          <span>© {new Date().getFullYear()} {agencyName}</span>
          <Link href="/admin" className="text-wed-muted hover:text-wed-accent no-underline">
            Quản trị đại lý
          </Link>
        </div>
      </footer>
    </div>
  );
}
