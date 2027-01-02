// Site chính không giữ dữ liệu riêng, mọi thứ đọc và ghi thẳng ở dịch vụ trung tâm.

export class CentralError extends Error {
  constructor(
    message: string,
    /** Thử lại nguyên thao tác có thể được, ví dụ khi mất kết nối. */
    public readonly retry: boolean,
  ) {
    super(message);
    this.name = "CentralError";
  }
}

export function centralUrl(): string {
  const url = process.env.CENTRAL_URL;
  if (!url) throw new Error("Thiếu CENTRAL_URL");
  return url.replace(/\/+$/, "");
}

export async function central<T>(method: "GET" | "POST" | "PATCH" | "DELETE", path: string, body?: unknown): Promise<T> {
  const url = `${centralUrl()}/v1/admin/${path}`;
  const token = process.env.CENTRAL_ADMIN_TOKEN;
  if (!token) throw new Error("Thiếu CENTRAL_ADMIN_TOKEN");
  let res: Response;
  try {
    res = await fetch(url, {
      method,
      headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
  } catch {
    throw new CentralError("Không kết nối được dịch vụ trung tâm nên chưa lưu.", true);
  }
  const data = await res.json().catch(() => null);
  if (res.ok && data !== null) return data as T;
  if (res.status === 401) throw new CentralError("Mã kết nối dịch vụ trung tâm không đúng. Kiểm tra CENTRAL_ADMIN_TOKEN.", false);
  if (res.status >= 400 && res.status < 500 && data?.error) throw new CentralError(data.error, false);
  throw new CentralError("Dịch vụ trung tâm đang lỗi nên chưa lưu.", true);
}
