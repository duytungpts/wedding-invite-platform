import { redirect } from "next/navigation";
import type { PurchaseRequest } from "@wedding/license-worker/types";
import { NavLinks } from "@ops/components/nav-links";
import { isOpsAuthenticated } from "@ops/lib/auth";
import { central } from "@ops/lib/central";
import { logout } from "../actions";

export const dynamic = "force-dynamic";

export default async function MainLayout({ children }: { children: React.ReactNode }) {
  if (!(await isOpsAuthenticated())) redirect("/login");
  // Mất kết nối thì chỉ không hiện số đơn, từng trang tự báo lỗi
  const orders = await central<PurchaseRequest[]>("GET", "orders").catch(() => []);
  return (
    <>
      <header>
        <b>Site chính</b>
        <NavLinks waiting={orders.filter((o) => o.state === "pending").length} />
        <form action={logout}>
          <button>Đăng xuất</button>
        </form>
      </header>
      <main>{children}</main>
    </>
  );
}
