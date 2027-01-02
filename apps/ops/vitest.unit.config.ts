import { defineProject } from "vitest/config";

export default defineProject({
  test: {
    name: "@wedding/ops",
    include: ["src/**/*.test.ts"],
    environment: "node",
  },
});
