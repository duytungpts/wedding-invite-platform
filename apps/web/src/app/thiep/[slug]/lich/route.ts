import { calendarFile } from "@wedding/core";
import { getContainer } from "@web/composition";
import { loadPublic } from "@web/lib/public-invitation";

/** Tệp lịch của thiệp. Là đường dẫn thật vì nhiều trình duyệt trong ứng dụng không tải được tệp tạo tại chỗ. */
export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const found = await loadPublic((await params).slug);
  const file = found && calendarFile(found.invitation.published.content, getContainer().clock.now());
  if (!file) return new Response("Không tìm thấy thiệp", { status: 404 });
  return new Response(file, {
    headers: { "Content-Type": "text/calendar; charset=utf-8", "Content-Disposition": 'inline; filename="dam-cuoi.ics"', "Cache-Control": "no-store", "X-Robots-Tag": "noindex" },
  });
}
