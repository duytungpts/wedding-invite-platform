import type { PublishProblem } from "@wedding/core/client";

export type ApiResult<T> = { ok: true; data: T } | { ok: false; status: number; error: string; problems?: PublishProblem[] };

/** Gọi API quản trị. Mất mạng thì status là 0. */
export async function callApi<T>(url: string, init: RequestInit & { json?: unknown } = {}): Promise<ApiResult<T>> {
  const { json, ...rest } = init;
  try {
    const res = await fetch(url, {
      ...rest,
      ...(json === undefined ? {} : { body: JSON.stringify(json), headers: { "Content-Type": "application/json" } }),
    });
    const data = await res.json().catch(() => null);
    return res.ok
      ? { ok: true, data: data as T }
      : { ok: false, status: res.status, error: data?.error ?? "Máy chủ đang lỗi. Thử lại sau ít phút.", problems: data?.problems };
  } catch {
    return { ok: false, status: 0, error: "Mất kết nối. Kiểm tra mạng rồi thử lại." };
  }
}

export async function copyText(text: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const area = document.createElement("textarea");
    area.value = text;
    document.body.append(area);
    area.select();
    document.execCommand("copy");
    area.remove();
  }
}
