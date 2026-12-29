import { describe, expect, it } from "vitest";
import { FixedClock } from "@wedding/core/testing";
import {
  LICENSE_CACHE_TTL_MS,
  LICENSE_OFFLINE_GRACE_MS,
  WorkerLicenseVerifier,
} from "@web/adapters/license";

describe("WorkerLicenseVerifier (cache 24h + offline grace 30 ngày)", () => {
  it("gọi worker 1 lần và cache trong 24h", async () => {
    const clock = new FixedClock(new Date("2026-04-01T00:00:00Z"));
    let calls = 0;
    const verifier = new WorkerLicenseVerifier({
      workerUrl: "https://license.example.com",
      licenseKey: "lic-1",
      clock,
      fetchImpl: async () => {
        calls++;
        return new Response(JSON.stringify({ status: "active" }), { status: 200 });
      },
    });

    expect(await verifier.status()).toBe("active");
    clock.setTo(new Date(clock.now().getTime() + LICENSE_CACHE_TTL_MS - 1000));
    expect(await verifier.status()).toBe("active");
    expect(calls).toBe(1);

    clock.setTo(new Date(clock.now().getTime() + 2000));
    expect(await verifier.status()).toBe("active");
    expect(calls).toBe(2);
  });

  it("offline <= 30 ngày sau khi active → grace; > 30 ngày → lapsed", async () => {
    const clock = new FixedClock(new Date("2026-04-01T00:00:00Z"));
    let online = true;
    const verifier = new WorkerLicenseVerifier({
      workerUrl: "https://license.example.com",
      licenseKey: "lic-1",
      clock,
      fetchImpl: async () => {
        if (!online) throw new Error("network down");
        return new Response(JSON.stringify({ status: "active" }), { status: 200 });
      },
    });

    expect(await verifier.status()).toBe("active");
    online = false;

    // 10 ngày sau: vẫn trong 30 ngày grace
    clock.setTo(new Date("2026-04-11T00:00:00Z"));
    expect(await verifier.status()).toBe("grace");

    // 31 ngày sau lần active cuối: hết grace → lapsed
    clock.setTo(new Date(new Date("2026-04-01T00:00:00Z").getTime() + LICENSE_OFFLINE_GRACE_MS + 1000));
    expect(await verifier.status()).toBe("lapsed");
  });

  it("worker trả 404 → lapsed ngay", async () => {
    const clock = new FixedClock(new Date("2026-04-01T00:00:00Z"));
    const verifier = new WorkerLicenseVerifier({
      workerUrl: "https://license.example.com",
      licenseKey: "unknown",
      clock,
      fetchImpl: async () => new Response("Not Found", { status: 404 }),
    });
    expect(await verifier.status()).toBe("lapsed");
  });
});
