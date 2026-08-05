---
description: ESLint disable comments must be targeted and justified — no file-level suppressions
globs: "**/*.{ts,tsx,js,jsx}"
alwaysApply: false
---

# ESLint Disable Comments

## Rules

### Disable on the specific line only

Never disable a rule for an entire file or a large block. Suppress only the exact line that triggers the rule.

```typescript
// ❌ Don't — disables for the entire file
/* eslint-disable @typescript-eslint/no-explicit-any */

// ❌ Don't — disables a large block
/* eslint-disable sonarjs/cognitive-complexity */
function myComplexFunction() {
  // ... 80 lines ...
}
/* eslint-enable sonarjs/cognitive-complexity */

// ✅ Do — targeted to the one line that needs it
const handler = data as any; // eslint-disable-line @typescript-eslint/no-explicit-any
```

### Never modify the global ESLint config for component-specific issues

Component-specific suppressions belong inline in the component file, not in `eslint.config.js` or `.eslintrc`.

### A rule violation is a signal to fix something, not just ignore it

If a rule fires, that is the linter telling you the function does too much. Refactor before suppressing. Acceptable reasons to suppress complexity rules are genuinely unavoidable algorithmic complexity, false positives from the linter, or other very specific situations.

### Add a comment explaining why when you do suppress

```typescript
// ✅ Do — suppression with justification
// eslint-disable-next-line @typescript-eslint/no-unsafe-member-access -- third-party SDK typings are incomplete
const value = sdk.internal.getValue();
```

## Never Do These

- `// eslint-disable` with no rule name (disables all rules on the line)
- `/* eslint-disable */` at the top of a file
- Adding a new `rules: { "some-rule": "off" }` entry to the shared config without team discussion
