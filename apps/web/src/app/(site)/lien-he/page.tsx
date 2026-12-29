import { DEFAULT_SITE_PAGES } from "@wedding/core";
import { getContainer } from "@web/composition";
import { Button } from "@web/components/ui/button";
import { Input } from "@web/components/ui/input";
import { submitContactLeadAction } from "./actions";

export const dynamic = "force-dynamic";

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const query = await searchParams;
  const container = getContainer();
  const page =
    (await container.sitePages.get(container.agencyId, "contact").catch(() => null)) ??
    DEFAULT_SITE_PAGES.contact;

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold text-wed-ink">{page.heroTitle}</h1>
        <p className="text-wed-muted">{page.heroSubtitle}</p>
      </header>

      {query.sent ? (
        <div
          className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900"
          data-testid="contact-success"
        >
          Cảm ơn bạn đã liên hệ! Studio đã nhận được thông tin và sẽ phản hồi sớm nhất.
        </div>
      ) : null}

      {query.error ? (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900">
          {query.error}
        </div>
      ) : null}

      <form action={submitContactLeadAction} className="rounded-xl border border-wed-line bg-white p-6 space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="lead-name" className="text-sm font-medium text-wed-ink">
            Họ và tên *
          </label>
          <Input id="lead-name" name="name" required placeholder="Nguyễn Văn A" />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="lead-phone" className="text-sm font-medium text-wed-ink">
            Số điện thoại / Zalo *
          </label>
          <Input id="lead-phone" name="phone" required placeholder="0912345678" />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="lead-message" className="text-sm font-medium text-wed-ink">
            Nhu cầu / Ghi chú
          </label>
          <textarea
            id="lead-message"
            name="message"
            rows={4}
            defaultValue={query.mau ? `Quan tâm mẫu thiệp: ${query.mau}` : ""}
            placeholder="Ngày cưới dự kiến, phong cách mong muốn..."
            className="w-full rounded-[var(--radius-wed)] border border-wed-line bg-white px-3 py-2 text-sm text-wed-ink focus:outline-none focus:ring-2 focus:ring-wed-accent"
          />
        </div>

        <Button type="submit" className="w-full">
          Gửi yêu cầu tư vấn
        </Button>
      </form>
    </div>
  );
}
