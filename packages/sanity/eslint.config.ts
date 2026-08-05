import { defineConfig, globalIgnores } from "eslint/config";
import { reactConfig } from "@nr/eslint-config/react";

export default defineConfig([
  globalIgnores(["sanity.types.ts", "src/components", "src/lib/apple-news"]),
  ...reactConfig({
    tsconfigRootDir: import.meta.dirname,
    allowDefaultProject: ["vitest.config.ts"],
  }),
  {
    rules: {
      "@typescript-eslint/consistent-type-assertions": "off",
    },
  },
  {
    files: ["src/resolve.ts", "src/schema/**/*.ts"],
    rules: {
      "@typescript-eslint/no-unsafe-assignment": "off",
    },
  },
]);
