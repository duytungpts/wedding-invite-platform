import type { DnsProvider } from "../ports";

interface CloudflareApiResponse {
  success: boolean;
  result?: { id: string; name: string };
  errors?: Array<{ message?: string }>;
}

/**
 * Adapter thật gọi Cloudflare DNS v4 API để tạo A record proxied cho subdomain đại lý.
 */
export class CloudflareDnsProvider implements DnsProvider {
  constructor(
    private readonly opts: {
      apiToken: string;
      zoneId: string;
      vpsIp: string;
      proxied?: boolean;
      fetchImpl?: typeof fetch;
    },
  ) {}

  async createSubdomainRecord(input: {
    subdomain: string;
    platformDomain: string;
  }): Promise<string> {
    const fqdn = `${input.subdomain}.${input.platformDomain}`;
    const doFetch = this.opts.fetchImpl ?? fetch;
    const url = `https://api.cloudflare.com/client/v4/zones/${encodeURIComponent(this.opts.zoneId)}/dns_records`;

    const res = await doFetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.opts.apiToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        type: "A",
        name: fqdn,
        content: this.opts.vpsIp,
        ttl: 1,
        proxied: this.opts.proxied ?? true,
      }),
    });

    const data = (await res.json()) as CloudflareApiResponse;
    if (!res.ok || !data.success) {
      const msg = data.errors?.[0]?.message ?? `HTTP ${res.status}`;
      throw new Error(`Cloudflare DNS lỗi khi tạo ${fqdn}: ${msg}`);
    }
    return `CF DNS A ${fqdn} -> ${this.opts.vpsIp} (id=${data.result?.id ?? "ok"})`;
  }
}
