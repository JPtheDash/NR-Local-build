import { defineConfig } from "eslint/config";
import { nodeConfig } from "@nr/eslint-config/node";

export default defineConfig([
  ...nodeConfig({ tsconfigRootDir: import.meta.dirname }),
  {
    rules: {
      // CLI scripts need to report progress and exit with a status code
      "no-console": "off",
      "unicorn/no-process-exit": "off",
    },
  },
]);
