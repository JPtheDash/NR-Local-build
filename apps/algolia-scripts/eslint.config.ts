import { defineConfig } from "eslint/config";
import { nodeConfig } from "@nr/eslint-config/node";

export default defineConfig([
  ...nodeConfig({
    tsconfigRootDir: import.meta.dirname,
    allowDefaultProject: ["vitest.config.ts", "src/*.test.ts"],
  }),
  {
    rules: {
      // Disabled as CLI apps needs to console log
      "no-console": "off",
    },
  },
]);
