import { z } from "zod";

const ReplySchema = z.object({
  collections: z.array(z.string()),
  giftsLeft: z.number(),
  giftsPerYear: z.number(),
  account: z.object({ bank: z.string(), number: z.string(), holder: z.string() }).nullable(),
  items: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      required: z.enum(["basic", "pro", "ultra", "retail"]),
      price: z.number().nullable(),
      collections: z.array(z.string()),
      order: z.object({ id: z.number(), code: z.string(), price: z.number() }).nullable(),
      rejected: z.string().nullable(),
    }),
  ),
});
export type StoreView = z.infer<typeof ReplySchema>;
export type StoreItem = StoreView["items"][number];
export type StoreAction = "buy" | "gift" | "cancel";

export class StoreError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = "StoreError";
  }
}

/** Kho mẫu nằm ở dịch vụ trung tâm. Site không lưu lại, mất kết nối thì chỉ kho mẫu tạm không mở được. */
export class CentralTemplateStore {
  constructor(private readonly opts: { url: string; licenseKey: string; fetchImpl?: typeof fetch }) {}

  async view(): Promise<StoreView> {
    const view = ReplySchema.safeParse(await this.call("GET", ""));
    if (!view.success) throw new StoreError("Kho mẫu đang lỗi. Thử lại sau ít phút.", 503);
    return view.data;
  }

  async act(templateId: string, action: StoreAction): Promise<void> {
    await this.call("POST", `/${encodeURIComponent(templateId)}/${action}`);
  }

  private async call(method: string, path: string): Promise<unknown> {
    const res = await (this.opts.fetchImpl ?? fetch)(`${this.opts.url.replace(/\/+$/, "")}/v1/store${path}`, {
      method,
      headers: { authorization: `Bearer ${this.opts.licenseKey}` },
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    }).catch(() => null);
    if (!res) throw new StoreError("Không kết nối được kho mẫu. Thử lại sau ít phút.", 503);
    const data = (await res.json().catch(() => null)) as { error?: string } | null;
    if (res.ok) return data;
    // Lỗi do mã của site hoặc do trung tâm thì đại lý không tự sửa được, không nhắc lại nguyên văn
    if ((res.status === 403 || res.status === 409) && data?.error) throw new StoreError(data.error, res.status);
    throw new StoreError("Kho mẫu đang lỗi. Thử lại sau ít phút.", 503);
  }
}
