import { defineProject } from "vitest/config";

export default defineProject({
  test: {
    name: "@wedding/license-worker",
    include: ["src/**/*.test.ts"],
    environment: "node",
  },
});
