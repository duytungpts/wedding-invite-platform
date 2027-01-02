import { describe, expect, it } from "vitest";
import { deployWave, rollbackWave, selectWaveTargets, type TenantTarget } from "./deploy-waves";

const fleet: TenantTarget[] = [
  { agencyId: "canary-1", domain: "canary.thiepcuoi.vn", currentTag: "v1.0.0", isCanary: true },
  { agencyId: "studio-1", domain: "s1.thiepcuoi.vn", currentTag: "v1.0.0" },
  { agencyId: "studio-2", domain: "s2.thiepcuoi.vn", currentTag: "v1.0.0" },
  { agencyId: "studio-3", domain: "s3.thiepcuoi.vn", currentTag: "v1.0.0" },
  { agencyId: "studio-4", domain: "s4.thiepcuoi.vn", currentTag: "v1.0.0" },
  { agencyId: "studio-5", domain: "s5.thiepcuoi.vn", currentTag: "v1.0.0" },
];

describe("Deploy Waves & Rollback (Flow F6)", () => {
  it("selectWaveTargets chọn đúng canary, 20%, và 100%", () => {
    expect(selectWaveTargets(fleet, "canary", "v1.1.0").map((t) => t.agencyId)).toEqual(["canary-1"]);
    expect(selectWaveTargets(fleet, "20", "v1.1.0").map((t) => t.agencyId)).toEqual(["studio-1"]);
    expect(selectWaveTargets(fleet, "100", "v1.1.0")).toHaveLength(6);
  });

  it("deployWave dừng ngay khi 1 đại lý fail /api/health — không lan lỗi sang phần còn lại", async () => {
    const deployed: string[] = [];
    const report = await deployWave(
      { tenants: fleet, wave: "100", targetTag: "v1.1.0" },
      {
        deployer: {
          async updateImage({ agencyId }) {
            deployed.push(agencyId);
          },
        },
        health: {
          async check(url) {
            if (url.includes("s2.thiepcuoi.vn")) {
              return { ok: false, status: 503, detail: "DB timeout" };
            }
            return { ok: true, status: 200 };
          },
        },
      },
    );

    expect(report.aborted).toBe(true);
    expect(report.failedAgencyId).toBe("studio-2");
    expect(deployed).toEqual(["canary-1", "studio-1", "studio-2"]);
    expect(report.outcomes).toHaveLength(3);
    expect(report.outcomes[2]!.ok).toBe(false);
  });

  it("rollbackWave đưa các đại lý đã deploy về tag cũ", async () => {
    const rolledBack: string[] = [];
    const outcomes = await rollbackWave(
      { tenants: fleet.slice(0, 2), previousTag: "v1.0.0" },
      {
        deployer: {
          async updateImage({ agencyId, imageTag }) {
            rolledBack.push(`${agencyId}@${imageTag}`);
          },
        },
        health: {
          async check() {
            return { ok: true, status: 200 };
          },
        },
      },
    );

    expect(rolledBack).toEqual(["canary-1@v1.0.0", "studio-1@v1.0.0"]);
    expect(outcomes.every((o) => o.ok)).toBe(true);
  });
});
