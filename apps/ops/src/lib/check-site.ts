import type { Agency } from "@wedding/license-worker/types";

export interface SiteCheck {
  label: string;
  ok: boolean;
  hint: string;
}

async function opens(url: string, good: (res: Response) => Promise<boolean>): Promise<boolean> {
  try {
    const res = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(8000) });
    return res.ok && (await good(res));
  } catch {
    return false;
  }
}

/** Kiểm tra site từ ngoài vào, đúng đường mà đại lý sẽ đi (BR16). */
export async function checkSite(a: Agency): Promise<SiteCheck[]> {
  const origin = `${process.env.SITE_PROTOCOL ?? "https"}://${a.domain}`;
  const [healthy, login] = await Promise.all([
    opens(`${origin}/api/health`, async (r) => ((await r.json().catch(() => null)) as { ok?: boolean } | null)?.ok === true),
    opens(`${origin}/admin/login`, async () => true),
  ]);
  return [
    { label: `Site mở được bằng ${a.domain}`, ok: healthy, hint: "Kiểm tra tên miền đã trỏ về máy chủ và lệnh tạo site đã chạy xong." },
    { label: "Site lấy được quyền dùng mẫu", ok: a.lastSeenAt !== null, hint: "Kiểm tra LICENSE_WORKER_URL và LICENSE_KEY trong lệnh tạo site." },
    { label: "Trang đăng nhập mở được", ok: login, hint: "Xem nhật ký của site trên máy chủ." },
  ];
}
