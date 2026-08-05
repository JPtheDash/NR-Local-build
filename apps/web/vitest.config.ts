import path from "node:path";
import { fileURLToPath } from "node:url";

import { defineConfig } from "vitest/config";

import { storybookTest } from "@storybook/addon-vitest/vitest-plugin";

import react from "@vitejs/plugin-react";

import { playwright } from "@vitest/browser-playwright";

const dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [react()],
  ssr: {
    noExternal: ["next-i18next"],
  },
  test: {
    silent: "passed-only",
    projects: [
      {
        extends: true,
        test: {
          name: "unit",
          include: ["src/**/*.test.ts"],
          environment: "node",
          globals: false,
          isolate: true,
          pool: "threads",
          // Matches the ui project's maxWorkers below — Vitest 4 requires
          // projects to either share maxWorkers or run in different
          // sequence.groupOrder groups (i.e. sequentially instead of
          // alongside each other).
          maxWorkers: 2,
          setupFiles: ["./src/lib/test/setup-tests-unit.ts"],
        },
      },
      {
        extends: true,
        test: {
          name: "ui",
          include: ["src/**/*.test.tsx"],
          environment: "jsdom",
          globals: true,
          isolate: true,
          // CI runners auto-detect ~1 usable worker (cpus - 1), serializing
          // per-file jsdom setup. maxWorkers: 2 cut CI wall-clock ~19%
          // (562s -> 457s); 4 regressed to 497s from oversubscribing what
          // is effectively a 2-vCPU runner, so 2 is the measured sweet spot.
          maxWorkers: 2,
          setupFiles: ["./src/lib/test/setup-tests-ui.tsx"],
        },
      },
      {
        extends: true,
        plugins: [
          storybookTest({ configDir: path.join(dirname, ".storybook") }),
        ],
        test: {
          name: "storybook",
          browser: {
            enabled: true,
            headless: true,
            provider: playwright({}),
            instances: [{ browser: "chromium" }],
          },
        },
      },
    ],
    coverage: {
      reporter: ["text", "json-summary", "json"],
    },
  },
  resolve: {
    tsconfigPaths: true,
    alias: {
      "next-sanity/image": path.join(
        dirname,
        "src/lib/test/next-sanity-image-shim.tsx",
      ),
      "@freestar/pubfig-adslot-react-component": path.join(
        dirname,
        "src/lib/test/freestar-adslot-shim.tsx",
      ),
    },
  },
});
