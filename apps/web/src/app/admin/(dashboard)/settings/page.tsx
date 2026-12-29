import { TEMPLATE_REGISTRY } from "@wedding/core";
import { getContainer } from "@web/composition";
import { updateAgencySettingsAction } from "./actions";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const query = await searchParams;
  const container = getContainer();
  const profile = await container.agencyProfile.get();
  const enabledSet = new Set(profile?.enabledTemplates ?? []);

  return (
    <section>
      <h1>Cài đặt thương hiệu & gói mẫu thiệp</h1>
      {query.saved ? <p className="form-ok">Đã lưu cài đặt thương hiệu.</p> : null}
      {query.error ? <p className="form-error">{query.error}</p> : null}

      <form action={updateAgencySettingsAction} className="form-stack">
        <label>
          Tên studio / đại lý
          <input name="name" required defaultValue={profile?.name ?? "Studio Thiệp Cưới"} />
        </label>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
          <label>
            Màu chính (hex #rrggbb)
            <input name="primaryColor" required defaultValue={profile?.brand.primary ?? "#a63d5f"} />
          </label>
          <label>
            Màu phụ (hex #rrggbb)
            <input name="secondaryColor" required defaultValue={profile?.brand.secondary ?? "#221b1e"} />
          </label>
        </div>

        <label>
          Tên miền (subdomain hoặc custom domain)
          <input name="domain" placeholder="studio.thiepcuoi.vn" defaultValue={profile?.domain ?? ""} />
        </label>

        <fieldset style={{ border: "1px solid #e5e5e5", borderRadius: 8, padding: "1rem" }}>
          <legend style={{ fontWeight: 600, padding: "0 0.4rem" }}>
            Mẫu thiệp được bật ({enabledSet.size}/{TEMPLATE_REGISTRY.length})
          </legend>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: "0.5rem" }}>
            {TEMPLATE_REGISTRY.map((tpl) => (
              <label
                key={tpl.id}
                style={{ display: "flex", flexDirection: "row", alignItems: "center", gap: "0.5rem" }}
              >
                <input
                  type="checkbox"
                  name="enabledTemplates"
                  value={tpl.id}
                  defaultChecked={enabledSet.has(tpl.id)}
                />
                <span>
                  {tpl.name} <small style={{ opacity: 0.65 }}>({tpl.id})</small>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <button type="submit">Lưu cài đặt</button>
      </form>
    </section>
  );
}
