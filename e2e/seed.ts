import { execSync } from "node:child_process";
import { rmSync } from "node:fs";
import { resetCentral, stopCentral } from "./central";
import { env, WEB } from "./env";

// Mỗi lần chạy bắt đầu từ cơ sở dữ liệu trống. Cần Postgres ở cổng 5433 (pnpm --filter web db:start).
export default async function globalSetup() {
  await resetCentral();
  rmSync(env.MEDIA_DIR!, { recursive: true, force: true });
  // Tạo thiệp mẫu trước khi áp gói, nên bước này không hỏi trung tâm
  for (const script of ["reset-e2e-db", "db-migrate", "seed-demo"]) {
    execSync(`pnpm exec tsx scripts/${script}.ts`, { cwd: WEB, stdio: "inherit", env: { ...env, LICENSE_WORKER_URL: "", LICENSE_STATUS: "active" } });
  }
  return stopCentral;
}
