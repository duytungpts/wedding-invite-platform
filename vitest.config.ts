import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    projects: [
      "packages/*/vitest.unit.config.ts",
      "apps/license-worker/vitest.unit.config.ts",
      "apps/ops/vitest.unit.config.ts",
      "apps/web/vitest.unit.config.ts",
    ],
  },
});
