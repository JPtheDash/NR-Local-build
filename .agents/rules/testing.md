---
description: General rules for testing.
globs: "**/*.test.{ts,tsx}"
alwaysApply: false
---

# Testing

## Testing environment

The testing environment is configured already based on the file path/extension. Never manually specify the `@vitest-environment` within a test file.
