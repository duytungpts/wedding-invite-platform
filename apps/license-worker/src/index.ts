export type WorkerLicenseStatus = "active" | "grace" | "lapsed" | "archived";

export interface LicenseRecord {
  key: string;
  agencyId: string;
  plan: string;
  status: WorkerLicenseStatus;
  issuedAt: string;
  expiresAt: string | null;
}

export interface KvStore {
  get(key: string): Promise<string | null>;
  put(key: string, value: string): Promise<void>;
}

export interface WorkerEnv {
  LICENSES_KV: KvStore;
  ADMIN_API_TOKEN: string;
}

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
}

export function resolveEffectiveStatus(record: LicenseRecord, now: Date): WorkerLicenseStatus {
  if (record.status === "archived" || record.status === "lapsed") {
    return record.status;
  }
  if (record.expiresAt && new Date(record.expiresAt).getTime() < now.getTime()) {
    return "lapsed";
  }
  return record.status;
}

export async function handleLicenseRequest(
  req: Request,
  env: WorkerEnv,
  now = new Date(),
): Promise<Response> {
  const url = new URL(req.url);

  if (req.method === "GET" && url.pathname === "/health") {
    return json({ ok: true });
  }

  if (req.method === "GET" && url.pathname === "/v1/verify") {
    const key = url.searchParams.get("key")?.trim();
    if (!key) {
      return json({ error: "Missing key" }, 400);
    }
    const raw = await env.LICENSES_KV.get(key);
    if (!raw) {
      return json({ error: "License not found" }, 404);
    }
    const record = JSON.parse(raw) as LicenseRecord;
    const status = resolveEffectiveStatus(record, now);
    return json({
      key: record.key,
      agencyId: record.agencyId,
      plan: record.plan,
      status,
      expiresAt: record.expiresAt,
    });
  }

  if (req.method === "POST" && url.pathname === "/v1/licenses") {
    const auth = req.headers.get("authorization") ?? "";
    if (!env.ADMIN_API_TOKEN || auth !== `Bearer ${env.ADMIN_API_TOKEN}`) {
      return json({ error: "Unauthorized" }, 401);
    }
    let body: Partial<LicenseRecord>;
    try {
      body = (await req.json()) as Partial<LicenseRecord>;
    } catch {
      return json({ error: "Invalid JSON" }, 400);
    }
    if (!body.key || !body.agencyId || !body.plan) {
      return json({ error: "key, agencyId, plan are required" }, 400);
    }
    const status: WorkerLicenseStatus =
      body.status === "grace" || body.status === "lapsed" || body.status === "archived"
        ? body.status
        : "active";
    const record: LicenseRecord = {
      key: body.key,
      agencyId: body.agencyId,
      plan: body.plan,
      status,
      issuedAt: body.issuedAt ?? now.toISOString(),
      expiresAt: body.expiresAt ?? null,
    };
    await env.LICENSES_KV.put(record.key, JSON.stringify(record));
    return json(record, 201);
  }

  return json({ error: "Not found" }, 404);
}

const worker = {
  fetch(req: Request, env: WorkerEnv): Promise<Response> {
    return handleLicenseRequest(req, env);
  },
};

export default worker;
