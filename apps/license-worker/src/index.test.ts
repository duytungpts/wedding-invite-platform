import { describe, expect, it } from "vitest";
import { handleLicenseRequest, type KvStore, type WorkerEnv } from "./index";

class MemoryKv implements KvStore {
  private map = new Map<string, string>();
  async get(key: string) {
    return this.map.get(key) ?? null;
  }
  async put(key: string, value: string) {
    this.map.set(key, value);
  }
}

function makeEnv(): WorkerEnv {
  return { LICENSES_KV: new MemoryKv(), ADMIN_API_TOKEN: "secret-admin-token" };
}

describe("Cloudflare License Worker", () => {
  it("POST /v1/licenses không có token → 401", async () => {
    const res = await handleLicenseRequest(
      new Request("https://lic.example.com/v1/licenses", {
        method: "POST",
        body: JSON.stringify({ key: "k1", agencyId: "a1", plan: "pro" }),
      }),
      makeEnv(),
    );
    expect(res.status).toBe(401);
  });

  it("phát hành license → GET /v1/verify trả active; quá expiresAt → tự động trả lapsed", async () => {
    const env = makeEnv();
    const issueRes = await handleLicenseRequest(
      new Request("https://lic.example.com/v1/licenses", {
        method: "POST",
        headers: { Authorization: "Bearer secret-admin-token", "Content-Type": "application/json" },
        body: JSON.stringify({
          key: "lic-studio-1",
          agencyId: "studio-1",
          plan: "pro",
          expiresAt: "2026-06-01T00:00:00Z",
        }),
      }),
      env,
      new Date("2026-04-01T00:00:00Z"),
    );
    expect(issueRes.status).toBe(201);

    const activeRes = await handleLicenseRequest(
      new Request("https://lic.example.com/v1/verify?key=lic-studio-1"),
      env,
      new Date("2026-05-01T00:00:00Z"),
    );
    expect(activeRes.status).toBe(200);
    expect(((await activeRes.json()) as { status: string }).status).toBe("active");

    const expiredRes = await handleLicenseRequest(
      new Request("https://lic.example.com/v1/verify?key=lic-studio-1"),
      env,
      new Date("2026-07-01T00:00:00Z"),
    );
    expect(expiredRes.status).toBe(200);
    expect(((await expiredRes.json()) as { status: string }).status).toBe("lapsed");
  });

  it("key không tồn tại → 404", async () => {
    const res = await handleLicenseRequest(
      new Request("https://lic.example.com/v1/verify?key=missing"),
      makeEnv(),
    );
    expect(res.status).toBe(404);
  });
});
