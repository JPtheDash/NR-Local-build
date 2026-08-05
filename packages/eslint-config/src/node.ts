import { defineConfig } from "eslint/config";
import js from "@eslint/js";
import tseslint from "typescript-eslint";
import eslintConfigPrettier from "eslint-config-prettier/flat";
import { configs as sonarjsConfigs } from "eslint-plugin-sonarjs";
import unicorn from "eslint-plugin-unicorn";
import { importX } from "eslint-plugin-import-x";
import pluginPromise from "eslint-plugin-promise";
import json from "@eslint/json";
import vitest from "@vitest/eslint-plugin";
import simpleImportSort from "eslint-plugin-simple-import-sort";
import pluginSecurity from "eslint-plugin-security";
import { createTypeScriptImportResolver } from "eslint-import-resolver-typescript";

import type { Linter } from "eslint";

import globals from "globals";
import tsParser from "@typescript-eslint/parser";

export type NodeConfigOptions = Readonly<{
  tsconfigRootDir: string;
  allowDefaultProject?: string[];
  maximumDefaultProjectFileMatchCount?: number;
}>;

export function nodeConfig(options: NodeConfigOptions): Linter.Config[] {
  return defineConfig([
    {
      ignores: ["**/dist/**"],
    },
    {
      files: ["**/*.json"],
      ignores: ["package-lock.json"],
      plugins: { json },
      language: "json/json",
      extends: ["json/recommended"],
    },
    {
      files: ["**/*.{ts,tsx,js,jsx,mjs,cjs}"],
      linterOptions: {
        reportUnusedDisableDirectives: "error",
        reportUnusedInlineConfigs: "error",
      },
      extends: [
        js.configs.recommended,
        tseslint.configs.recommendedTypeChecked,
        sonarjsConfigs.recommended,
        unicorn.configs.recommended,
        // @ts-expect-error -- eslint-plugin-promise types "flat/recommended" against the older @types/eslint Linter.Config, incompatible with defineConfig()'s ExtendsElement. https://github.com/typescript-eslint/typescript-eslint/issues/10899
        pluginPromise.configs["flat/recommended"],
        importX.flatConfigs.recommended,
        importX.flatConfigs.typescript,
        eslintConfigPrettier,
        // @ts-expect-error -- eslint-plugin-security has the same @types/eslint vs ExtendsElement incompatibility as eslint-plugin-promise above. https://github.com/typescript-eslint/typescript-eslint/issues/10899
        pluginSecurity.configs.recommended,
      ],

      settings: {
        "import-x/resolver-next": [
          createTypeScriptImportResolver({
            alwaysTryTypes: true,
            project: "./tsconfig.json",
          }),
        ],
      },

      languageOptions: {
        globals: {
          ...globals.node,
        },
        parser: tsParser,
        ecmaVersion: "latest",
        sourceType: "module",
        parserOptions: {
          projectService: {
            allowDefaultProject: options.allowDefaultProject ?? [],
            maximumDefaultProjectFileMatchCount_THIS_WILL_SLOW_DOWN_LINTING:
              options.maximumDefaultProjectFileMatchCount,
          },
          tsconfigRootDir: options.tsconfigRootDir,
        },
      },

      plugins: {
        "simple-import-sort": simpleImportSort,
      },

      rules: {
        // typescript-eslint extending core rules
        "@typescript-eslint/consistent-type-assertions": [
          "error",
          {
            assertionStyle: "never",
          },
        ],
        "@typescript-eslint/dot-notation": "error",
        "@typescript-eslint/no-loop-func": "error",
        "no-unused-private-class-members": "off",
        "@typescript-eslint/no-unused-private-class-members": "error",
        "@typescript-eslint/no-useless-constructor": "error",
        "@typescript-eslint/prefer-destructuring": [
          "error",
          {
            VariableDeclarator: { array: false, object: true },
            AssignmentExpression: { array: false, object: false },
          },
        ],
        "@typescript-eslint/return-await": "error",

        // Globally Tuned rules
        "@typescript-eslint/array-type": "error",
        "@typescript-eslint/consistent-type-imports": "error",
        "@typescript-eslint/no-confusing-non-null-assertion": "error",
        "@typescript-eslint/no-deprecated": "error",
        "@typescript-eslint/no-non-null-assertion": "error",
        "@typescript-eslint/no-shadow": "error",
        "@typescript-eslint/no-unnecessary-template-expression": "error",
        "@typescript-eslint/no-unused-expressions": [
          "error",
          { allowShortCircuit: true },
        ],
        "@typescript-eslint/prefer-optional-chain": "error",
        "@typescript-eslint/prefer-string-starts-ends-with": "error",
        "@typescript-eslint/switch-exhaustiveness-check": [
          "error",
          { considerDefaultExhaustiveForUnions: true },
        ],
        "accessor-pairs": "error",
        "array-callback-return": "error",
        eqeqeq: ["error", "smart"],
        "import-x/consistent-type-specifier-style": "error",
        "import-x/no-duplicates": "error",
        "import-x/no-named-as-default": "off",
        "import-x/no-named-as-default-member": "off",
        "import-x/no-self-import": "error",
        "max-lines": [
          "error",
          { max: 600, skipBlankLines: true, skipComments: true },
        ],
        "no-alert": "error",
        "no-caller": "error",
        "no-console": "error",
        "no-constructor-return": "error",
        "no-continue": "error",
        "no-else-return": "error",
        "no-eval": "error",
        "no-extend-native": "error",
        "no-extra-bind": "error",
        "no-iterator": "error",
        "no-lone-blocks": "error",
        "no-lonely-if": "error",
        "no-multi-str": "error",
        "no-new-func": "error",
        "no-new-wrappers": "error",
        "no-object-constructor": "error",
        "no-octal-escape": "error",
        "no-promise-executor-return": "error",
        "no-proto": "error",
        "no-script-url": "error",
        "no-self-compare": "error",
        "no-sequences": "error",
        "no-template-curly-in-string": "error",
        "no-undef-init": "error",
        "no-unmodified-loop-condition": "error",
        "no-unneeded-ternary": ["error", { defaultAssignment: false }],
        "no-unreachable-loop": "error",
        "no-useless-assignment": "error",
        "no-useless-call": "error",
        "no-useless-computed-key": "error",
        "no-useless-rename": "error",
        "no-useless-return": "error",
        "object-shorthand": "error",
        "operator-assignment": "error",
        "prefer-arrow-callback": "error",
        "prefer-exponentiation-operator": "error",
        "prefer-numeric-literals": "error",
        "prefer-object-spread": "error",
        "prefer-regex-literals": "error",
        "prefer-template": "error",
        "promise/always-return": ["error", { ignoreLastCallback: true }],
        "promise/catch-or-return": ["error", { allowFinally: true }],
        complexity: ["error", 15],
        curly: ["error", "all"],
        "require-atomic-updates": "error",
        "security/detect-object-injection": "off",
        "sonarjs/deprecation": "off",
        "sonarjs/todo-tag": "off",
        "sonarjs/unused-import": "off", // Duplicative of @typescript-eslint/no-unused-vars
        "unicorn/consistent-boolean-name": "off",
        "unicorn/consistent-compound-words": "off",
        "unicorn/consistent-conditional-object-spread": "off",
        "unicorn/filename-case": "off",
        "unicorn/logical-assignment-operators": "off",
        "unicorn/max-nested-calls": "off",
        "unicorn/name-replacements": "off",
        "unicorn/no-array-callback-reference": "off",
        "unicorn/no-array-for-each": "off",
        "unicorn/no-array-reduce": "off",
        "unicorn/no-declarations-before-early-exit": "off",
        "unicorn/no-for-each": "off",
        "unicorn/no-global-object-property-assignment": "off",
        "unicorn/no-non-function-verb-prefix": "off",
        "unicorn/no-null": "off",
        "unicorn/no-top-level-assignment-in-function": "off",
        "unicorn/no-top-level-side-effects": "off",
        "unicorn/no-useless-coercion": "off",
        "unicorn/no-useless-switch-case": "off",
        "unicorn/numeric-separators-style": "off",
        "unicorn/prefer-array-from-async": "off",
        "unicorn/prefer-array-last-methods": "off",
        "unicorn/prefer-await": "off",
        "unicorn/prefer-boolean-return": "off",
        "unicorn/prefer-classlist-toggle": "off",
        "unicorn/prefer-continue": "off",
        "unicorn/prefer-dom-node-replace-children": "off",
        "unicorn/prefer-early-return": "off",
        "unicorn/prefer-global-this": "off",
        "unicorn/prefer-includes-over-repeated-comparisons": "off",
        "unicorn/prefer-minimal-ternary": "off",
        "unicorn/prefer-number-coercion": "off",
        "unicorn/prefer-number-is-safe-integer": "off",
        "unicorn/prefer-number-properties": "off",
        "unicorn/prefer-object-define-properties": "off",
        "unicorn/prefer-string-repeat": "off",
        "unicorn/prefer-ternary": "off",
        "unicorn/prefer-uint": "off",
        "unicorn/prefer-uint8array-base64": "off",
        "unicorn/prevent-abbreviations": "off",
        "unicorn/switch-case-braces": "off",
        yoda: ["error", "never", { onlyEquality: true }],
      },
    },
    {
      files: ["**/*.test.*"],
      extends: [vitest.configs.recommended],
      rules: {
        "vitest/prefer-to-have-length": "error",
        "@typescript-eslint/consistent-type-assertions": "off",
      },
    },
  ]);
}
