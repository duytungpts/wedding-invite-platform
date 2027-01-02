import { redirect } from "next/navigation";
import { AccessPolicy } from "@wedding/core";
import { getAdminSession } from "@web/auth/session";
import { AdminNav } from "@web/components/admin/admin-nav";
import { getContainer } from "@web/composition";
import "../../globals.css";
import "../../iphone.css";
import "../admin.css";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  if (!(await getAdminSession())) {
    redirect("/admin/login");
  }
  const c = getContainer();
  const [profile, status] = await Promise.all([c.agencyProfile.get(), c.license.status()]);
  const locked = !AccessPolicy.decide(status, c.clock.now(), null).adminWrite;
  return (
    <div className="shell">
      <AdminNav studio={profile.name} />
      <div>
        {locked && (
          <p className="lock">
            Site đã hết hạn nên tạm khóa phần chỉnh sửa. Thiệp đã gửi vẫn mở được bình thường. Liên hệ nền tảng để gia hạn.
          </p>
        )}
        <main>{children}</main>
      </div>
    </div>
  );
}
