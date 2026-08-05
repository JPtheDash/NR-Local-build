import { defineConfig } from "eslint/config";

import { nodeConfig } from "./src/node.js";

export default defineConfig([
  ...nodeConfig({
    tsconfigRootDir: import.meta.dirname,
    allowDefaultProject: ["vitest.config.ts", "src/rules/*.test.ts"],
  }),
]);
