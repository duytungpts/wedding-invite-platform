import { SaveSwitch } from "@web/components/admin/save-switch";
import { TemplateTabs } from "@web/components/admin/template-tabs";
import { getContainer } from "@web/composition";
import { usableTemplates } from "@web/lib/templates";

const SOURCES = { bought: "Đã mua", gift: "Được tặng" };

export default async function MyTemplatesPage() {
  const c = getContainer();
  const [rights, profile] = await Promise.all([c.license.entitlements(), c.agencyProfile.get()]);
  const templates = usableTemplates(rights);
  return (
    <div className="adm">
      <h1 style={{ marginBottom: 14 }}>Mẫu thiệp</h1>
      <TemplateTabs tab="mine" />
      <p className="muted" style={{ marginBottom: 22 }}>
        Tắt một mẫu thì mẫu đó không hiện trên website, bạn vẫn tạo thiệp bằng mẫu đó được.
      </p>
      {rights.status === "grace" && <p className="warn" style={{ marginBottom: 22 }}>Đang mất kết nối với nền tảng. Dưới đây là danh sách mẫu lần gần nhất, bạn vẫn làm việc bình thường.</p>}
      {templates.length > 0 ? (
        <div className="mine">
          {templates.map((t) => (
            <div key={t.id} data-template-id={t.id}>
              <span className="pic">
                <img src={`/templates/${t.id}.jpg`} alt="" />
              </span>
              <h2>{t.name}</h2>
              <p className="muted small">{rights.owned[t.id] ? SOURCES[rights.owned[t.id]!] : "Theo gói"}</p>
              <SaveSwitch
                url={`/api/admin/templates/${t.id}`}
                field="visible"
                on={!profile.hiddenTemplates.includes(t.id)}
                label="Hiện trên website"
                saidOn="Mẫu đã hiện trên website."
                saidOff="Đã ẩn khỏi website. Bạn vẫn tạo thiệp bằng mẫu này được."
              />
              <a className="link" href={`/xem-mau/${t.id}`}>
                Xem thử
              </a>
            </div>
          ))}
        </div>
      ) : (
        <div className="empty">
          <h2>Chưa có mẫu nào</h2>
          <p>Gói của bạn chưa có mẫu. Liên hệ nền tảng để kiểm tra.</p>
        </div>
      )}
    </div>
  );
}
