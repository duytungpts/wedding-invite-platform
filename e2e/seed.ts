import { execSync } from "node:child_process";
import path from "node:path";

// Global setup: seed 3 thiệp demo qua use cases (scripts/seed-demo.ts, idempotent).
// Yêu cầu Postgres nhúng đang chạy ở cổng 5433 (pnpm --filter web db:start).
export default function globalSetup() {
  execSync("pnpm exec tsx scripts/seed-demo.ts", {
    cwd: path.resolve(__dirname, "../apps/web"),
    stdio: "inherit",
    env: process.env,
  });
}
