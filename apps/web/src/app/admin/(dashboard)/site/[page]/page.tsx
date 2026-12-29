import Link from "next/link";
import { notFound } from "next/navigation";
import {
  DEFAULT_SITE_PAGES,
  isSitePageKey,
  ListContactLeads,
  SITE_PAGE_KEYS,
  SITE_PAGE_LABELS,
} from "@wedding/core";
import { getContainer } from "@web/composition";
import { saveSitePageAction } from "./actions";

export const dynamic = "force-dynamic";

export default async function AdminSitePageEditor({
  params,
  searchParams,
}: {
  params: Promise<{ page: string }>;
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const { page } = await params;
  const query = await searchParams;
  if (!isSitePageKey(page)) {
    notFound();
  }

  const container = getContainer();
  const [stored, leads] = await Promise.all([
    container.sitePages.get(container.agencyId, page),
    new ListContactLeads({ leads: container.contactLeads }).execute({ agencyId: container.agencyId }),
  ]);
  const content = stored ?? DEFAULT_SITE_PAGES[page];

  return (
    <section>
      <h1>Quản lý website đại lý — {SITE_PAGE_LABELS[page]}</h1>
      <nav style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", marginBottom: "1rem" }}>
        {SITE_PAGE_KEYS.map((key) => (
          <Link
            key={key}
            href={`/admin/site/${key}`}
            style={{ fontWeight: key === page ? 700 : 400, textDecoration: key === page ? "underline" : "none" }}
          >
            {SITE_PAGE_LABELS[key]}
          </Link>
        ))}
      </nav>

      {query.saved ? <p className="form-ok">Đã lưu nội dung trang.</p> : null}
      {query.error ? <p className="form-error">{query.error}</p> : null}

      <form action={saveSitePageAction} className="form-stack">
        <input type="hidden" name="pageKey" value={page} />
        <label>
          Tiêu đề chính (Hero Title)
          <input name="heroTitle" required defaultValue={content.heroTitle} />
        </label>
        <label>
          Mô tả ngắn (Hero Subtitle)
          <textarea name="heroSubtitle" rows={3} defaultValue={content.heroSubtitle} />
        </label>

        <h2>Các mục nội dung (tối đa 4 mục — để trống tiêu đề nếu không dùng)</h2>
        {[1, 2, 3, 4].map((i) => {
          const sec = content.sections[i - 1];
          return (
            <div key={i} style={{ display: "flex", flexDirection: "column", gap: "0.4rem", marginBottom: "0.6rem" }}>
              <input
                name={`section-heading-${i}`}
                placeholder={`Tiêu đề mục ${i}`}
                defaultValue={sec?.heading ?? ""}
              />
              <textarea
                name={`section-body-${i}`}
                rows={2}
                placeholder={`Nội dung mục ${i}`}
                defaultValue={sec?.body ?? ""}
              />
            </div>
          );
        })}

        <button type="submit">Lưu trang</button>
      </form>

      <h2 style={{ marginTop: "2rem" }}>Khách liên hệ tư vấn ({leads.length})</h2>
      {leads.length === 0 ? (
        <p>Chưa có yêu cầu tư vấn nào.</p>
      ) : (
        <table data-testid="contact-leads-table" style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th style={{ textAlign: "left", padding: "0.5rem" }}>Họ tên</th>
              <th style={{ textAlign: "left", padding: "0.5rem" }}>Số điện thoại</th>
              <th style={{ textAlign: "left", padding: "0.5rem" }}>Ghi chú</th>
            </tr>
          </thead>
          <tbody>
            {leads.map((lead) => (
              <tr key={lead.id} style={{ borderTop: "1px solid #e5e5e5" }}>
                <td style={{ padding: "0.5rem" }}>{lead.name}</td>
                <td style={{ padding: "0.5rem" }}>{lead.phone}</td>
                <td style={{ padding: "0.5rem" }}>{lead.message}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
