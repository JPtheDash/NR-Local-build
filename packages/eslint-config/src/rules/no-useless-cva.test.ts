import { RuleTester } from "@typescript-eslint/rule-tester";

import rule from "./no-useless-cva.js";

const ruleTester = new RuleTester();

const noVariantsError = { messageId: "noVariants" as const };
const singleCombinationError = { messageId: "singleCombination" as const };

ruleTester.run("no-useless-cva", rule, {
  valid: [
    // Two values for a single variant key — 2 combinations
    {
      code: `cva("base", { variants: { size: { sm: "text-sm", md: "text-md" } } })`,
      filename: "valid-two-values.ts",
    },
    // Two variant keys, one with 2 values — 2 combinations
    {
      code: `cva("base", { variants: { size: { sm: "text-sm", md: "text-md" }, color: { blue: "text-blue" } } })`,
      filename: "valid-two-keys-one-has-two-values.ts",
    },
    // Two variant keys, both with 2 values — 4 combinations
    {
      code: `cva("base", { variants: { size: { sm: "text-sm", md: "text-md" }, color: { blue: "text-blue", red: "text-red" } } })`,
      filename: "valid-four-combinations.ts",
    },
    // Dynamic config — not an object literal, skip
    {
      code: `cva("base", config)`,
      filename: "valid-dynamic-config.ts",
    },
    // Dynamic variants value — not an object literal, skip
    {
      code: `cva("base", { variants: someVariants })`,
      filename: "valid-dynamic-variants.ts",
    },
    // Spread element in the config object — can't analyze
    {
      code: `cva("base", { ...config })`,
      filename: "valid-spread-config.ts",
    },
    // Spread in variants properties — can't analyze
    {
      code: `cva("base", { variants: { ...extraVariants } })`,
      filename: "valid-spread-in-variants.ts",
    },
    // Spread inside an individual variant group — can't analyze
    {
      code: `cva("base", { variants: { size: { ...sizeVariants } } })`,
      filename: "valid-spread-in-variant-group.ts",
    },
    // Non-identifier callee — not a cva() call we recognize
    {
      code: `obj.cva("base")`,
      filename: "valid-method-call.ts",
    },
  ],
  invalid: [
    // No second argument
    {
      code: `cva("base-class")`,
      filename: "invalid-no-config.ts",
      errors: [noVariantsError],
    },
    // Empty config object (no variants key)
    {
      code: `cva("base", {})`,
      filename: "invalid-empty-config.ts",
      errors: [noVariantsError],
    },
    // Config with only defaultVariants, no variants key
    {
      code: `cva("base", { defaultVariants: { size: "md" } })`,
      filename: "invalid-only-default-variants.ts",
      errors: [noVariantsError],
    },
    // Config with only compoundVariants, no variants key
    {
      code: `cva("base", { compoundVariants: [{ size: "md", class: "extra" }] })`,
      filename: "invalid-only-compound-variants.ts",
      errors: [noVariantsError],
    },
    // Empty variants object
    {
      code: `cva("base", { variants: {} })`,
      filename: "invalid-empty-variants.ts",
      errors: [noVariantsError],
    },
    // One variant key with a single value — 1 combination
    {
      code: `cva("base", { variants: { size: { md: "text-md" } } })`,
      filename: "invalid-single-value.ts",
      errors: [singleCombinationError],
    },
    // Two variant keys, each with a single value — 1×1 = 1 combination
    {
      code: `cva("base", { variants: { size: { md: "text-md" }, color: { blue: "text-blue" } } })`,
      filename: "invalid-two-keys-each-one-value.ts",
      errors: [singleCombinationError],
    },
    // Empty string variant value
    {
      code: `cva("base", { variants: { variant: { default: "" } } })`,
      filename: "invalid-empty-string-variant.ts",
      errors: [singleCombinationError],
    },
    // Real-world example: no second argument
    {
      code: `cva("flex items-center gap-1")`,
      filename: "invalid-real-no-config.ts",
      errors: [noVariantsError],
    },
    // Real-world example: single-value variant with empty string value
    {
      code: `cva("flex w-full flex-col items-start gap-2", { variants: { variant: { default: "" } } })`,
      filename: "invalid-real-single-variant.ts",
      errors: [singleCombinationError],
    },
  ],
});
