import type { Collection, Template } from "@wedding/license-worker/types";
import { moveCollectionUp, removeCollection, saveCollection } from "@ops/app/actions";
import { ActionForm } from "@ops/components/action-form";
import { TemplateRow } from "@ops/components/template-row";
import { central } from "@ops/lib/central";

export default async function TemplatesPage() {
  const [templates, collections] = await Promise.all([central<Template[]>("GET", "templates"), central<Collection[]>("GET", "collections")]);
  return (
    <>
      <h1 style={{ marginBottom: 8 }}>Mẫu thiệp</h1>
      <p className="muted" style={{ maxWidth: "46em" }}>
        Thay đổi có tác dụng trên site đại lý trong 5 phút.
      </p>
      <ul className="mau">
        {templates.map((t) => (
          <TemplateRow key={`${t.id}-${t.required}-${t.state}-${t.price}-${t.collections.join()}`} template={t} collections={collections} />
        ))}
      </ul>
      <p className="muted small" style={{ maxWidth: "50em" }}>
        Mẫu đã bán không chuyển lên quyền cao hơn được, vì đại lý đang dùng sẽ mất mẫu. Chỉ mở bán mẫu đã có trong phần mềm.
      </p>
      <section style={{ marginTop: 44 }}>
        <h2>Bộ sưu tập</h2>
        <p className="muted small">Chỉ để trưng bày trong kho mẫu của đại lý, không ảnh hưởng quyền dùng.</p>
        {collections.map((c, i) => (
          <div className="row" key={`${c.id}-${c.name}`} style={{ marginTop: 12, alignItems: "flex-start" }}>
            <ActionForm action={saveCollection.bind(null, c.id)}>
              <div className="row">
                <input name="name" defaultValue={c.name} maxLength={40} aria-label={`Tên bộ sưu tập ${i + 1}`} style={{ width: 240 }} />
                <button className="btn o" aria-label={`Đổi tên ${c.name}`}>
                  Đổi tên
                </button>
              </div>
            </ActionForm>
            {i > 0 && (
              <ActionForm action={moveCollectionUp.bind(null, c.id)}>
                <button className="link" aria-label={`Đưa ${c.name} lên trên`}>
                  Lên trên
                </button>
              </ActionForm>
            )}
            <ActionForm action={removeCollection.bind(null, c.id)} confirm={`Bỏ bộ sưu tập ${c.name}? Các mẫu trong bộ vẫn còn.`}>
              <button className="link" aria-label={`Bỏ ${c.name}`}>
                Bỏ
              </button>
            </ActionForm>
          </div>
        ))}
        <div style={{ marginTop: 20 }}>
          <ActionForm key={collections.length} action={saveCollection.bind(null, null)}>
            <div className="row">
              <input name="name" maxLength={40} aria-label="Tên bộ sưu tập mới" style={{ width: 240 }} />
              <button className="btn o">Thêm bộ sưu tập</button>
            </div>
          </ActionForm>
        </div>
      </section>
    </>
  );
}
