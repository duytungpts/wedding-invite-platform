import { afterEach, expect, it, vi } from "vitest";
import { central, CentralError } from "./central";

vi.stubEnv("CENTRAL_URL", "https://trung-tam.example.com/");
vi.stubEnv("CENTRAL_ADMIN_TOKEN", "bi-mat");
afterEach(() => vi.unstubAllGlobals());

it("gửi mã quản trị trong header", async () => {
  const calls: Request[] = [];
  vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
    calls.push(new Request(url, init));
    return Response.json([]);
  });
  await central("GET", "agencies");
  expect(calls[0]!.url).toBe("https://trung-tam.example.com/v1/admin/agencies");
  expect(calls[0]!.headers.get("authorization")).toBe("Bearer bi-mat");
});

it("mất kết nối và lỗi máy chủ được thử lại, dữ liệu sai thì không", async () => {
  vi.stubGlobal("fetch", async () => {
    throw new TypeError("fetch failed");
  });
  await expect(central("GET", "agencies")).rejects.toMatchObject({ retry: true });
  vi.stubGlobal("fetch", async () => new Response("<html>", { status: 502 }));
  await expect(central("GET", "agencies")).rejects.toMatchObject({ retry: true });
  vi.stubGlobal("fetch", async () => Response.json({ error: "Tên miền này đã có đại lý khác dùng." }, { status: 409 }));
  await expect(central("POST", "agencies", {})).rejects.toEqual(new CentralError("Tên miền này đã có đại lý khác dùng.", false));
});
