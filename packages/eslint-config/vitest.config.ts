import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["src/rules/**/*.test.ts"],
    setupFiles: ["./src/rules/setup-rule-tester.ts"],
    pool: "threads",
  },
});
