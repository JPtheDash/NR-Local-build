import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
    // Importing this app's modules pulls in env-validated clients (Sanity,
    // MySQL) at module load time; unit tests don't need real credentials.
    // Matches the CI check workflow, which sets this the same way.
    env: { SKIP_ENV_VALIDATION: "true" },
    pool: "threads",
  },
  resolve: {
    alias: [
      // Mirrors this app's own tsconfig "@/*" path alias for Vite/Vitest.
      {
        find: "@",
        replacement: fileURLToPath(new URL("./src", import.meta.url)),
      },
      // @nr/wordpress-to-sanity resolves its own internal "#/*" imports via
      // tsconfig paths at build/runtime (tsc, tsx); Vite doesn't read that
      // package's tsconfig, so tests importing from it need this mirrored here.
      {
        find: "#",
        replacement: fileURLToPath(
          new URL("../../packages/wordpress-to-sanity/src", import.meta.url),
        ),
      },
    ],
  },
});
