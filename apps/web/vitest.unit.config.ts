import { defineProject } from "vitest/config";

export default defineProject({
  test: {
    name: "@wedding/web",
    include: ["src/**/*.test.ts"],
    environment: "node",
  },
});
