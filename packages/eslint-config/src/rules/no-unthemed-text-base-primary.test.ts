import { RuleTester } from "@typescript-eslint/rule-tester";

import rule from "./no-unthemed-text-base-primary.js";

const ruleTester = new RuleTester({
  languageOptions: {
    parserOptions: {
      ecmaFeatures: { jsx: true },
    },
  },
});

const missingThemeError = { messageId: "missingTheme" as const };

ruleTester.run("no-unthemed-text-base-primary", rule, {
  valid: [
    {
      code: `<div className="font-bold text-sm" />`,
      filename: "valid-no-restricted-class.tsx",
    },
    {
      code: `<div className="text-text-base-primary themelight" />`,
      filename: "valid-string-with-themelight.tsx",
    },
    {
      code: `<div className="text-text-base-primary themedark" />`,
      filename: "valid-string-with-themedark.tsx",
    },
    {
      code: "<div className={`text-text-base-primary themelight`} />",
      filename: "valid-template-with-themelight.tsx",
    },
    {
      code: `<div className={cn("text-text-base-primary", "themelight")} />`,
      filename: "valid-cn-call-with-themelight.tsx",
    },
    {
      code: `<div className={cn({"text-text-base-primary": true, "themelight": true})} />`,
      filename: "valid-cn-object-with-themelight.tsx",
    },
    {
      code: `<div className={condition ? "text-text-base-primary themelight" : "themedark"} />`,
      filename: "valid-conditional-with-theme.tsx",
    },
    {
      code: `<div className={flag && "text-text-base-primary themelight"} />`,
      filename: "valid-logical-with-themelight.tsx",
    },
    {
      code: `<body className="text-text-base-primary" />`,
      filename: "valid-body-element.tsx",
    },
    {
      code: `<div className={cn(["text-text-base-primary", "themelight"])} />`,
      filename: "valid-cn-array-with-themelight.tsx",
    },
    {
      code: `const cls = cn("text-text-base-primary", "themelight");`,
      filename: "valid-standalone-cn-with-themelight.tsx",
    },
    {
      code: `const cls = cva("text-text-base-primary themelight");`,
      filename: "valid-standalone-cva-base-with-themelight.tsx",
    },
    {
      code: `const cls = cva("base", { variants: { color: { primary: "text-text-base-primary themelight" } } });`,
      filename: "valid-standalone-cva-variant-with-themelight.tsx",
    },
    {
      code: `const cls = cva("themelight", { variants: { color: { primary: "text-text-base-primary" } } });`,
      filename:
        "valid-standalone-cva-theme-in-base-class-with-restricted-in-variant.tsx",
    },
  ],
  invalid: [
    {
      code: `<div className="text-text-base-primary" />`,
      filename: "invalid-bare-string.tsx",
      errors: [missingThemeError],
    },
    {
      code: "<div className={`text-text-base-primary`} />",
      filename: "invalid-template-no-theme.tsx",
      errors: [missingThemeError],
    },
    {
      code: `<div className={cn("text-text-base-primary")} />`,
      filename: "invalid-cn-no-theme.tsx",
      errors: [missingThemeError],
    },
    {
      code: `<div className={cn("text-text-base-primary", "font-bold")} />`,
      filename: "invalid-cn-with-non-theme-classes.tsx",
      errors: [missingThemeError],
    },
    {
      code: `<div className={condition ? "text-text-base-primary" : "other-class"} />`,
      filename: "invalid-conditional-no-theme.tsx",
      errors: [missingThemeError],
    },
    {
      code: `<div className={flag && "text-text-base-primary"} />`,
      filename: "invalid-logical-no-theme.tsx",
      errors: [missingThemeError],
    },
    {
      code: `<div className={cn({"text-text-base-primary": true})} />`,
      filename: "invalid-cn-object-no-theme.tsx",
      errors: [missingThemeError],
    },
  ],
});
