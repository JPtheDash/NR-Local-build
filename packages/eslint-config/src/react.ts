import { defineConfig } from "eslint/config";
import jsxA11y from "eslint-plugin-jsx-a11y";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import reactYouMightNotNeedAnEffect from "eslint-plugin-react-you-might-not-need-an-effect";
import testingLibrary from "eslint-plugin-testing-library";
import eslintReact from "@eslint-react/eslint-plugin";

import globals from "globals";

import { nodeConfig } from "./node.js";
import type { NodeConfigOptions } from "./node.js";

export type ReactConfigOptions = NodeConfigOptions &
  Readonly<{
    componentsGlob?: string;
  }>;

export function reactConfig(options: ReactConfigOptions) {
  return defineConfig([
    ...nodeConfig(options),
    {
      files: ["**/*.{ts,tsx,js,jsx,mjs,cjs}"],
      extends: [
        jsxA11y.flatConfigs.recommended,
        reactHooks.configs.flat["recommended-latest"],
        reactYouMightNotNeedAnEffect.configs.recommended,
        eslintReact.configs["strict-type-checked"],
      ],
      languageOptions: {
        globals: {
          ...globals.browser,
          ...globals.node,
        },
      },
      rules: {
        "jsx-a11y/html-has-lang": "off",
        "jsx-a11y/lang": "error",
        "jsx-a11y/no-redundant-roles": [
          "error",
          {
            ul: ["list"],
          },
        ],
      },
    },
    {
      files: [options.componentsGlob ?? "src/components/**/*.{tsx,jsx}"],
      plugins: {
        "react-refresh": reactRefresh,
      },
      rules: {
        "react-refresh/only-export-components": "error",
      },
    },
    {
      files: ["**/*.test.*"],
      extends: [testingLibrary.configs["flat/react"]],
      rules: {
        "react-hooks-extra/no-unnecessary-use-prefix": "off",
      },
    },
  ]);
}
