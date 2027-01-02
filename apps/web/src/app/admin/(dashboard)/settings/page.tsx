import { getQuotaBytes } from "@web/adapters/sharp-media-storage";
import { BrandForm } from "@web/components/admin/brand-form";
import { getContainer } from "@web/composition";

const GB = 1024 ** 3;
const PLAN_NAMES: Record<string, string> = { basic: "Basic", pro: "Pro", ultra: "Ultra" };

export default async function SettingsPage() {
  const c = getContainer();
  const [profile, rights, used] = await Promise.all([c.agencyProfile.get(), c.license.entitlements(), c.mediaStore.totalBytes()]);
  const quota = rights.quotaBytes ?? getQuotaBytes();
  // Hạn dùng là thời điểm hết ngày cuối, lùi một chút để ra đúng ngày cuối
  const lastDay = rights.expiresAt && new Date(rights.expiresAt.getTime() - 1).toLocaleDateString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", day: "2-digit", month: "2-digit", year: "numeric" });
  return (
    <div className="adm cai">
      <h1 style={{ marginBottom: 24 }}>Cài đặt</h1>
      <BrandForm name={profile.name} color={profile.brand.primary} logo={profile.logoKey && `/media/${profile.logoKey}`} contact={profile.contact} />
      <section className="sec">
        <div>
          <h2>Gói đang dùng</h2>
          <p className="muted small">Muốn đổi gói hoặc gia hạn, liên hệ nền tảng.</p>
        </div>
        <div>
        <table>
          <tbody>
            {rights.plan && (
              <tr>
                <td>Gói</td>
                <td>{PLAN_NAMES[rights.plan] ?? rights.plan}</td>
              </tr>
            )}
            {lastDay && (
              <tr>
                <td>Hạn dùng</td>
                <td>{lastDay}</td>
              </tr>
            )}
            <tr>
              <td>Dung lượng ảnh</td>
              <td>
                {(used / GB).toLocaleString("vi-VN", { maximumFractionDigits: 1 })} / {(quota / GB).toLocaleString("vi-VN", { maximumFractionDigits: 1 })} GB
              </td>
            </tr>
          </tbody>
        </table>
        {used > quota && <p className="warn">Kho ảnh đã vượt hạn mức nên không tải thêm được. Ảnh cũ giữ nguyên.</p>}
        </div>
      </section>
    </div>
  );
}
