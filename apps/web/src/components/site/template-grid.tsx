import type { TemplateManifest } from "@wedding/core";

/** Mỗi mẫu dẫn tới thiệp mẫu hoàn chỉnh. Không ghi tên gói hay giá sỉ (BR18). */
export function TemplateGrid({ templates }: { templates: TemplateManifest[] }) {
  return (
    <div className="kho">
      {templates.map((t) => (
        <a key={t.id} href={`/mau-thiep/${t.id}`} data-template-id={t.id}>
          <LongCard id={t.id} />
          <b>{t.name}</b>
          <span className="muted">{t.tagline}</span>
        </a>
      ))}
    </div>
  );
}

/** Ảnh dài của tấm thiệp trong một khung. CSS cho ảnh chạy trong khung khi cuộn hoặc rê chuột. */
export function LongCard({ id }: { id: string }) {
  return (
    <span className="dai">
      <img src={`/templates/${id}-dai.webp`} alt="" width={480} height={4185} loading="lazy" />
    </span>
  );
}
