import { defineProject } from "vitest/config";

export default defineProject({
  test: {
    name: "@wedding/provisioner",
    include: ["src/**/*.test.ts"],
    environment: "node",
  },
});
