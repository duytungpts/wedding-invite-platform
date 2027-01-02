import { spawn } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { CENTRAL_DB, CENTRAL_PORT, CENTRAL_TOKEN, env } from "./env";

// Dịch vụ trung tâm bật tắt được giữa chừng, để thử cảnh mất kết nối.
const PID = `${CENTRAL_DB}.pid`;

export function stopCentral(): void {
  if (!existsSync(PID)) return;
  try {
    process.kill(Number(readFileSync(PID, "utf8")));
  } catch {
    // Tiến trình đã tắt từ trước
  }
  rmSync(PID);
}

export async function startCentral(): Promise<void> {
  const child = spawn(process.execPath, [path.resolve(__dirname, "../apps/license-worker/scripts/local.ts")], {
    env: { ...process.env, CENTRAL_DB, PORT: String(CENTRAL_PORT), ADMIN_API_TOKEN: CENTRAL_TOKEN },
    stdio: "ignore",
    detached: true,
  });
  child.unref();
  writeFileSync(PID, String(child.pid));
  for (let i = 0; i < 50; i++) {
    if (await fetch(`${env.LICENSE_WORKER_URL}/health`).then((r) => r.ok, () => false)) return;
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error("Dịch vụ trung tâm không chạy được");
}

/** Dữ liệu đầu: một đại lý gói Basic, và mẫu Khối màu cần gói Pro. */
export async function resetCentral(): Promise<void> {
  stopCentral();
  await new Promise((r) => setTimeout(r, 300));
  mkdirSync(path.dirname(CENTRAL_DB), { recursive: true });
  for (const tail of ["", "-wal", "-shm", "-journal"]) rmSync(CENTRAL_DB + tail, { force: true });
  await startCentral();
  const { DatabaseSync } = await import("node:sqlite");
  const db = new DatabaseSync(CENTRAL_DB);
  db.exec("pragma busy_timeout = 5000; update templates set required = 'pro' where id = 'khoi-mau'");
  db.prepare("insert into agencies (id, license_key, name, domain, email, plan, expires_on, ready, created_at) values (?, ?, ?, ?, ?, 'basic', '2099-12-31', 0, ?)").run(
    env.AGENCY_ID!, env.LICENSE_KEY!, "Studio kiểm tra", "localhost:3200", "e2e@example.com", new Date().toISOString(),
  );
  db.close();
}
