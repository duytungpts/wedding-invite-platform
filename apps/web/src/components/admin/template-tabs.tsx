import Link from "next/link";

const TABS = [["mine", "/admin/templates", "Mẫu của tôi"], ["store", "/admin/store", "Kho mẫu mới"]] as const;

export function TemplateTabs({ tab }: { tab: "mine" | "store" }) {
  return (
    <nav className="tabs" aria-label="Mẫu thiệp">
      {TABS.map(([key, href, label]) => (
        <Link key={key} href={href} aria-current={key === tab ? "page" : undefined}>
          {label}
        </Link>
      ))}
    </nav>
  );
}
