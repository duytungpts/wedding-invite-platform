import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ContactLinks } from "@web/components/site/contact-links";
import { SiteNav } from "@web/components/site/site-nav";
import { getContainer } from "@web/composition";
import { contactLinks } from "@web/lib/contact";
import "../globals.css";
import "../iphone.css";
import "../site.css";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { name } = await getContainer().agencyProfile.get();
  return { title: `${name}, thiệp cưới online`, description: `Xem mẫu thiệp cưới online của ${name}.` };
}

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const { name, logoKey, brand, contact } = await getContainer().agencyProfile.get();
  return (
    <div className="site" style={{ "--w": brand.primary } as CSSProperties}>
      <header className="site-head">
        <Link href="/">{logoKey ? <img src={`/media/${logoKey}`} alt={name} /> : name}</Link>
        <SiteNav />
      </header>
      <main>{children}</main>
      <footer className="site-foot">
        <b>{name}</b>
        <ContactLinks links={contactLinks(contact)} />
        <a href="/admin">Studio đăng nhập</a>
      </footer>
    </div>
  );
}
