import { defineConfig } from "@playwright/test";
import { env, OPS_PORT, opsEnv, PORT } from "./e2e/env";

export default defineConfig({
  testDir: "./e2e",
  workers: 1,
  timeout: 60_000,
  globalSetup: "./e2e/seed.ts",
  use: {
    baseURL: `http://localhost:${PORT}`,
    locale: "vi-VN",
    permissions: ["clipboard-read", "clipboard-write"],
  },
  // Chạy bản build thật. Lần đầu mất khoảng một phút để build.
  webServer: [
    {
      command: `pnpm --filter web build && pnpm --filter web exec next start -p ${PORT}`,
      url: `http://localhost:${PORT}/templates/cham.jpg`,
      env,
      timeout: 300_000,
    },
    {
      command: `pnpm --filter @wedding/ops build && pnpm --filter @wedding/ops exec next start -p ${OPS_PORT}`,
      url: `http://localhost:${OPS_PORT}/login`,
      env: opsEnv,
      timeout: 300_000,
    },
  ],
});
