import { redirect } from "next/navigation";
import Link from "next/link";
import { getAdminSession } from "@web/auth/session";
import "@wedding/ui/tokens.css";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }
  return (
    <div className="admin-shell">
      <header className="admin-header">
        <strong>Panel đại lý</strong>
        <nav className="admin-nav">
          <Link href="/admin">Danh sách thiệp</Link>
          <Link href="/admin/invitations/new">Tạo thiệp mới</Link>
          <Link href="/admin/site/home">Website đại lý</Link>
          <Link href="/admin/settings">Cài đặt</Link>
          <span className="admin-user">{session.email}</span>
          <form action="/api/admin/logout" method="post">
            <button type="submit">Đăng xuất</button>
          </form>
        </nav>
      </header>
      <main className="admin-main">{children}</main>
    </div>
  );
}
