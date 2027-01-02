export type WaveName = "canary" | "20" | "100";

export interface TenantTarget {
  agencyId: string;
  domain: string;
  currentTag: string;
  isCanary?: boolean;
}

export interface WaveDeployer {
  updateImage(input: { agencyId: string; imageTag: string }): Promise<void>;
}

export interface HealthChecker {
  check(url: string): Promise<{ ok: boolean; status: number; detail?: string }>;
}

export interface WaveTenantOutcome {
  agencyId: string;
  domain: string;
  previousTag: string;
  targetTag: string;
  ok: boolean;
  error?: string;
}

export interface DeployWaveReport {
  wave: WaveName;
  targetTag: string;
  aborted: boolean;
  failedAgencyId: string | null;
  outcomes: WaveTenantOutcome[];
}

export function selectWaveTargets(
  tenants: readonly TenantTarget[],
  wave: WaveName,
  targetTag: string,
): TenantTarget[] {
  const pending = tenants.filter((t) => t.currentTag !== targetTag);
  if (pending.length === 0) return [];

  if (wave === "canary") {
    const marked = pending.filter((t) => t.isCanary);
    return marked.length > 0 ? marked : [pending[0]!];
  }

  if (wave === "20") {
    const nonCanary = pending.filter((t) => !t.isCanary);
    const pool = nonCanary.length > 0 ? nonCanary : pending;
    const count = Math.max(1, Math.ceil(pool.length * 0.2));
    return pool.slice(0, count);
  }

  return pending;
}

/**
 * Flow F6: Triển khai theo làn sóng (canary | 20 | 100).
 * Kiểm tra `/api/health` ngay sau mỗi đại lý — fail là DỪNG NGAY wave để chặn lỗi lan rộng.
 */
export async function deployWave(
  input: {
    tenants: readonly TenantTarget[];
    wave: WaveName;
    targetTag: string;
  },
  deps: {
    deployer: WaveDeployer;
    health: HealthChecker;
  },
): Promise<DeployWaveReport> {
  const targets = selectWaveTargets(input.tenants, input.wave, input.targetTag);
  const outcomes: WaveTenantOutcome[] = [];

  for (const tenant of targets) {
    try {
      await deps.deployer.updateImage({ agencyId: tenant.agencyId, imageTag: input.targetTag });
      const healthUrl = `https://${tenant.domain}/api/health`;
      const check = await deps.health.check(healthUrl);
      if (!check.ok) {
        outcomes.push({
          agencyId: tenant.agencyId,
          domain: tenant.domain,
          previousTag: tenant.currentTag,
          targetTag: input.targetTag,
          ok: false,
          error: check.detail ?? `Healthcheck failed (HTTP ${check.status})`,
        });
        return {
          wave: input.wave,
          targetTag: input.targetTag,
          aborted: true,
          failedAgencyId: tenant.agencyId,
          outcomes,
        };
      }
      outcomes.push({
        agencyId: tenant.agencyId,
        domain: tenant.domain,
        previousTag: tenant.currentTag,
        targetTag: input.targetTag,
        ok: true,
      });
    } catch (err) {
      outcomes.push({
        agencyId: tenant.agencyId,
        domain: tenant.domain,
        previousTag: tenant.currentTag,
        targetTag: input.targetTag,
        ok: false,
        error: err instanceof Error ? err.message : String(err),
      });
      return {
        wave: input.wave,
        targetTag: input.targetTag,
        aborted: true,
        failedAgencyId: tenant.agencyId,
        outcomes,
      };
    }
  }

  return {
    wave: input.wave,
    targetTag: input.targetTag,
    aborted: false,
    failedAgencyId: null,
    outcomes,
  };
}

/** Flow F6: Rollback về tag ổn định trước đó cho danh sách đại lý đã deploy. */
export async function rollbackWave(
  input: {
    tenants: readonly TenantTarget[];
    previousTag: string;
  },
  deps: {
    deployer: WaveDeployer;
    health: HealthChecker;
  },
): Promise<WaveTenantOutcome[]> {
  const outcomes: WaveTenantOutcome[] = [];
  for (const tenant of input.tenants) {
    await deps.deployer.updateImage({ agencyId: tenant.agencyId, imageTag: input.previousTag });
    const check = await deps.health.check(`https://${tenant.domain}/api/health`);
    outcomes.push({
      agencyId: tenant.agencyId,
      domain: tenant.domain,
      previousTag: tenant.currentTag,
      targetTag: input.previousTag,
      ok: check.ok,
      error: check.ok ? undefined : (check.detail ?? `HTTP ${check.status}`),
    });
  }
  return outcomes;
}
