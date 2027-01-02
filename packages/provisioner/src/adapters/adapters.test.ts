import { describe, expect, it } from "vitest";
import { CloudflareDnsProvider } from "./cloudflare-dns";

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
      proxied: false,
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
});
