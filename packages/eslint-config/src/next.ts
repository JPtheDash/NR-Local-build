import { defineConfig } from "eslint/config";
import next from "@next/eslint-plugin-next";
import betterTailwind from "eslint-plugin-better-tailwindcss";
import storybook from "eslint-plugin-storybook";

import type { ESLint, Linter } from "eslint";

import { reactConfig } from "./react.js";
import type { ReactConfigOptions } from "./react.js";
import noBareClassnameStrings from "./rules/no-bare-classname-strings.js";
import noReactNodeAsFunctionCall from "./rules/no-react-node-as-function-call.js";
import noUnthemedTextBasePrimary from "./rules/no-unthemed-text-base-primary.js";
import noUselessCva from "./rules/no-useless-cva.js";

export type NextConfigOptions = ReactConfigOptions &
  Readonly<{
    tailwindEntryPoint: string;
  }>;

// eslint-disable-next-line @typescript-eslint/consistent-type-assertions -- @typescript-eslint/utils rule shapes are structurally incompatible with Linter.Plugin["rules"] but runtime-compatible
const localPlugin = {
  rules: {
    "no-bare-classname-strings": noBareClassnameStrings,
    "no-react-node-as-function-call": noReactNodeAsFunctionCall,
    "no-unthemed-text-base-primary": noUnthemedTextBasePrimary,
    "no-useless-cva": noUselessCva,
  },
} as unknown as ESLint.Plugin;

export function nextConfig(options: NextConfigOptions) {
  return defineConfig([
    ...reactConfig(options),
    {
      files: ["**/*.{ts,tsx,js,jsx,mjs,cjs}"],
      extends: [next.configs.recommended, betterTailwind.configs.recommended],

      settings: {
        "better-tailwindcss": {
          entryPoint: options.tailwindEntryPoint,
        },
      },

      plugins: {
        local: localPlugin,
      },

      rules: {
        "local/no-bare-classname-strings": "error",
        "local/no-react-node-as-function-call": "error",
        "local/no-unthemed-text-base-primary": "error",
        "local/no-useless-cva": "error",
        "better-tailwindcss/enforce-canonical-classes": [
          "error",
          {
            ignore: [
              String.raw`border-([btlr]-)?\[length:var\(--border-width-[\w-]+\)\]`,
            ],
          },
        ],
        "better-tailwindcss/enforce-consistent-class-order": "off",
        "better-tailwindcss/enforce-consistent-line-wrapping": "off",
        "better-tailwindcss/no-restricted-classes": [
          "error",
          {
            restrict: [
              {
                pattern: String.raw`p[xytrblse]?-\[\d+(\.\d+)?px\]$`,
                message:
                  "Use a spacing token instead of an explicit pixel value for padding.",
              },
              {
                pattern: String.raw`-?m[xytrblse]?-\[\d+(\.\d+)?px\]$`,
                message:
                  "Use a spacing token instead of an explicit pixel value for margin.",
              },
              {
                pattern: String.raw`(w|h|size|min-w|max-w|min-h|max-h)-\[\d+(\.\d+)?px\]$`,
                message:
                  "Use a spacing token instead of an explicit pixel value for size.",
              },
            ],
          },
        ],
        "better-tailwindcss/no-unknown-classes": [
          "error",
          {
            ignore: [
              "nationalreview",
              "themelight",
              "themedark",
              "grid-standard",
              "focus-ring",
            ],
          },
        ],
      },
    },
    {
      files: ["**/*.stories.{jsx,tsx}"],
      // eslint-disable-next-line @typescript-eslint/consistent-type-assertions
      extends: [storybook.configs["flat/recommended"] as Linter.Config[]],
      rules: {
        "sonarjs/pseudo-random": "off",
        "@typescript-eslint/consistent-type-assertions": "off",
      },
    },
  ]);
}
