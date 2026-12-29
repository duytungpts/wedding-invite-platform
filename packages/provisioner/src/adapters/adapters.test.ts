import { describe, expect, it } from "vitest";
import { CloudflareDnsProvider } from "./cloudflare-dns";
import { WorkerLicenseIssuer } from "./worker-license";

describe("Provisioner real HTTP adapters", () => {
  it("CloudflareDnsProvider gửi đúng payload A record + Bearer token", async () => {
    let capturedUrl = "";
    let capturedAuth = "";
    let capturedBody: Record<string, unknown> = {};

    const dns = new CloudflareDnsProvider({
      apiToken: "cf-token-123",
      zoneId: "zone-abc",
      vpsIp: "203.0.113.10",
      fetchImpl: async (url, init) => {
        capturedUrl = String(url);
        capturedAuth = (init?.headers as Record<string, string>)["Authorization"] ?? "";
        capturedBody = JSON.parse(String(init?.body ?? "{}")) as Record<string, unknown>;
        return new Response(
          JSON.stringify({ success: true, result: { id: "rec-1", name: "hoa.thiepcuoi.vn" } }),
          { status: 200 },
        );
      },
    });

    const detail = await dns.createSubdomainRecord({
      subdomain: "hoa",
      platformDomain: "thiepcuoi.vn",
    });

    expect(capturedUrl).toBe("https://api.cloudflare.com/client/v4/zones/zone-abc/dns_records");
    expect(capturedAuth).toBe("Bearer cf-token-123");
    expect(capturedBody).toMatchObject({
      type: "A",
      name: "hoa.thiepcuoi.vn",
      content: "203.0.113.10",
      proxied: true,
    });
    expect(detail).toContain("rec-1");
  });

  it("CloudflareDnsProvider ném lỗi khi Cloudflare trả success: false", async () => {
    const dns = new CloudflareDnsProvider({
      apiToken: "bad",
      zoneId: "zone-abc",
      vpsIp: "203.0.113.10",
      fetchImpl: async () =>
        new Response(JSON.stringify({ success: false, errors: [{ message: "Invalid token" }] }), {
          status: 403,
        }),
    });

    await expect(
      dns.createSubdomainRecord({ subdomain: "hoa", platformDomain: "thiepcuoi.vn" }),
    ).rejects.toThrow(/Invalid token/);
  });

  it("WorkerLicenseIssuer gọi POST /v1/licenses với Bearer token và ném lỗi khi 401", async () => {
    let called = 0;
    const issuer = new WorkerLicenseIssuer({
      workerUrl: "https://lic.thiepcuoi.vn/",
      adminApiToken: "adm-secret",
      fetchImpl: async (url, init) => {
        called++;
        expect(String(url)).toBe("https://lic.thiepcuoi.vn/v1/licenses");
        expect((init?.headers as Record<string, string>)["Authorization"]).toBe("Bearer adm-secret");
        return new Response("{}", { status: 201 });
      },
    });

    await issuer.issueLicense({
      key: "lic_1",
      agencyId: "hoa",
      plan: "pro",
      expiresAt: "2027-01-01T00:00:00Z",
    });
    expect(called).toBe(1);

    const unauthorized = new WorkerLicenseIssuer({
      workerUrl: "https://lic.thiepcuoi.vn",
      adminApiToken: "wrong",
      fetchImpl: async () => new Response("Unauthorized", { status: 401 }),
    });
    await expect(
      unauthorized.setLicenseStatus({ key: "lic_1", status: "archived" }),
    ).rejects.toThrow(/401/);
  });
});
