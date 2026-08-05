import { defineConfig, globalIgnores } from "eslint/config";
import { nextConfig } from "@nr/eslint-config/next";

export default defineConfig([
  globalIgnores([
    ".next",
    ".pnp*",
    ".yarn",
    "**/generated/*",
    "public-storybook/mockServiceWorker.js",
    "storybook-static",
  ]),
  ...nextConfig({
    tsconfigRootDir: import.meta.dirname,
    allowDefaultProject: ["*.mjs", "*.cjs", "*.js", "src/sw.ts"],
    tailwindEntryPoint: "src/app/globals.css",
  }),
]);
