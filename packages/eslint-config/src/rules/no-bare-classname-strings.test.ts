import { RuleTester } from "@typescript-eslint/rule-tester";

import rule from "./no-bare-classname-strings.js";

const ruleTester = new RuleTester();

const error = { messageId: "bareClassName" as const };
const wrapWithCnSuggestion = { messageId: "wrapWithCn" as const };

ruleTester.run("no-bare-classname-strings", rule, {
  valid: [
    // cn() call — the correct pattern
    {
      code: `const className = cn("flex items-center")`,
      filename: "valid-cn-call.ts",
    },
    // cn() with conditional — still a function call
    {
      code: `const wrapperClassName = cn("w-full", isActive && "active")`,
      filename: "valid-cn-conditional.ts",
    },
    // cva() call — variant definitions are fine
    {
      code: `const buttonClassName = cva("base", { variants: { size: { sm: "text-sm", md: "text-md" } } })`,
      filename: "valid-cva-call.ts",
    },
    // Any other function call — not our concern
    {
      code: `const buttonClassName = someOtherFn("base")`,
      filename: "valid-other-fn.ts",
    },
    // Identifier reference — not a raw string
    {
      code: `const className = someVariable`,
      filename: "valid-identifier.ts",
    },
    // Name does not include "classname" — out of scope
    {
      code: `const label = "some text"`,
      filename: "valid-unrelated-name.ts",
    },
    // Non-string literal — not our concern
    {
      code: `const className = 42`,
      filename: "valid-number.ts",
    },
    // No initializer — nothing to check
    {
      code: `let className: string`,
      filename: "valid-no-init.ts",
    },
    // Destructuring — no simple identifier to check
    {
      code: `const { className } = props`,
      filename: "valid-destructuring.ts",
    },
  ],
  invalid: [
    // Plain string literal — no existing imports, so cn import is added
    {
      code: `const className = "flex items-center"`,
      filename: "invalid-plain-string.ts",
      errors: [
        {
          ...error,
          data: { name: "className" },
          suggestions: [
            {
              ...wrapWithCnSuggestion,
              output: `import { cn } from "@/lib/cn";\nconst className = cn("flex items-center")`,
            },
          ],
        },
      ],
    },
    // Prefix in name
    {
      code: `const wrapperClassName = "w-full p-4"`,
      filename: "invalid-prefixed-name.ts",
      errors: [
        {
          ...error,
          data: { name: "wrapperClassName" },
          suggestions: [
            {
              ...wrapWithCnSuggestion,
              output: `import { cn } from "@/lib/cn";\nconst wrapperClassName = cn("w-full p-4")`,
            },
          ],
        },
      ],
    },
    // Empty string
    {
      code: `const buttonClassName = ""`,
      filename: "invalid-empty-string.ts",
      errors: [
        {
          ...error,
          data: { name: "buttonClassName" },
          suggestions: [
            {
              ...wrapWithCnSuggestion,
              output: `import { cn } from "@/lib/cn";\nconst buttonClassName = cn("")`,
            },
          ],
        },
      ],
    },
    // Template literal without expressions
    {
      code: "const className = `flex items-center`",
      filename: "invalid-template-no-expr.ts",
      errors: [
        {
          ...error,
          data: { name: "className" },
          suggestions: [
            {
              ...wrapWithCnSuggestion,
              output:
                'import { cn } from "@/lib/cn";\nconst className = cn(`flex items-center`)',
            },
          ],
        },
      ],
    },
    // Template literal with interpolation
    {
      // eslint-disable-next-line no-template-curly-in-string -- this string describes a code pattern, not an actual template literal
      code: "const className = `text-${size} font-bold`",
      filename: "invalid-template-with-expr.ts",
      errors: [
        {
          ...error,
          data: { name: "className" },
          suggestions: [
            {
              ...wrapWithCnSuggestion,
              output:
                // eslint-disable-next-line no-template-curly-in-string -- same as above
                'import { cn } from "@/lib/cn";\nconst className = cn(`text-${size} font-bold`)',
            },
          ],
        },
      ],
    },
    // All-caps — case insensitive match
    {
      code: `const CLASSNAME = "uppercase-check"`,
      filename: "invalid-uppercase.ts",
      errors: [
        {
          ...error,
          data: { name: "CLASSNAME" },
          suggestions: [
            {
              ...wrapWithCnSuggestion,
              output: `import { cn } from "@/lib/cn";\nconst CLASSNAME = cn("uppercase-check")`,
            },
          ],
        },
      ],
    },
    // Lowercase "classname"
    {
      code: `const innerClassname = "rounded-lg"`,
      filename: "invalid-lowercase-n.ts",
      errors: [
        {
          ...error,
          data: { name: "innerClassname" },
          suggestions: [
            {
              ...wrapWithCnSuggestion,
              output: `import { cn } from "@/lib/cn";\nconst innerClassname = cn("rounded-lg")`,
            },
          ],
        },
      ],
    },
    // "classNames" (plural) still contains "classname"
    {
      code: `const classNames = "text-sm font-medium"`,
      filename: "invalid-plural.ts",
      errors: [
        {
          ...error,
          data: { name: "classNames" },
          suggestions: [
            {
              ...wrapWithCnSuggestion,
              output: `import { cn } from "@/lib/cn";\nconst classNames = cn("text-sm font-medium")`,
            },
          ],
        },
      ],
    },
    // let declaration — rule applies to all variable declarations
    {
      code: `let defaultClassName = "base-style"`,
      filename: "invalid-let.ts",
      errors: [
        {
          ...error,
          data: { name: "defaultClassName" },
          suggestions: [
            {
              ...wrapWithCnSuggestion,
              output: `import { cn } from "@/lib/cn";\nlet defaultClassName = cn("base-style")`,
            },
          ],
        },
      ],
    },
    // cn already imported — no duplicate import added
    {
      code: `import { cn } from "@/lib/cn";\nconst className = "flex items-center"`,
      filename: "invalid-cn-already-imported.ts",
      errors: [
        {
          ...error,
          data: { name: "className" },
          suggestions: [
            {
              ...wrapWithCnSuggestion,
              output: `import { cn } from "@/lib/cn";\nconst className = cn("flex items-center")`,
            },
          ],
        },
      ],
    },
    // Other imports present but not cn — import appended after last import
    {
      code: `import type { Foo } from "foo";\nconst className = "flex items-center"`,
      filename: "invalid-other-imports-no-cn.ts",
      errors: [
        {
          ...error,
          data: { name: "className" },
          suggestions: [
            {
              ...wrapWithCnSuggestion,
              output: `import type { Foo } from "foo";\nimport { cn } from "@/lib/cn";\nconst className = cn("flex items-center")`,
            },
          ],
        },
      ],
    },
  ],
});
