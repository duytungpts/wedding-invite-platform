import path from "node:path";
import { defineProject } from "vitest/config";

export default defineProject({
  test: {
    include: ["tests/contract/**/*.spec.ts"],
    environment: "node",
    hookTimeout: 30_000,
    testTimeout: 30_000,
  },
  resolve: {
    alias: {
      "@web": path.resolve(import.meta.dirname, "src"),
    },
  },
});
