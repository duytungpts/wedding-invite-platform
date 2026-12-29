import { TEMPLATE_REGISTRY } from "@wedding/core";
import { createInvitationAction } from "./actions";

export const dynamic = "force-dynamic";

export default async function NewInvitationPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  return (
    <section>
      <h1>Tạo thiệp mới</h1>
      {error ? <p className="form-error">{error}</p> : null}
      <form action={createInvitationAction} className="form-stack">
        <label>
          Tên cô dâu
          <input name="brideName" required />
        </label>
        <label>
          Tên chú rể
          <input name="groomName" required />
        </label>
        <label>
          Ngày cưới
          <input name="weddingDate" type="date" required />
        </label>
        <label>
          Link thiệp (tên trên đường dẫn)
          <input name="slug" placeholder="vd: minh-huong" required />
        </label>
        <fieldset>
          <legend>Mẫu thiệp</legend>
          {TEMPLATE_REGISTRY.map((t) => (
            <label key={t.id} className="radio-row">
              <input type="radio" name="templateId" value={t.id} required />
              {t.name}
            </label>
          ))}
        </fieldset>
        <button type="submit">Tạo thiệp</button>
      </form>
    </section>
  );
}
