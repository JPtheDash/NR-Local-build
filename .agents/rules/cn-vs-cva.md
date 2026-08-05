---
description: When to use cn() vs cva() for Tailwind class composition in React components
globs: "**/components/**/*.{ts,tsx}"
alwaysApply: false
---

# `cn()` vs `cva()` — Class Composition Rules

## Decision Rule

- Use **`cn()`** for any single set of classes, conditional class toggling, or one-off composition.
- Use **`cva()`** only when a component has two or more named variant axes with distinct class sets.
- Never extract single-use class strings into a separate `*-variants.ts` file. Inline them where they are used.

```typescript
// ❌ Don't — cva with no real variants
// button-variants.ts
export const buttonClasses = cva("px-4 py-2 rounded font-medium");

// ❌ Don't — extracting classes that are used exactly once
// card-variants.ts
const containerClasses = "flex flex-col gap-4 p-6";
const titleClasses = "text-xl font-bold";

// ✅ Do — inline single-use classes directly
export const Card = ({ className }: CardProps) => (
  <div className={cn("flex flex-col gap-4 p-6", className)}>
    <h2 className="text-xl font-bold">{title}</h2>
  </div>
);

// ✅ Do — cva only when multiple genuine variants exist
export const badgeVariants = cva("inline-flex items-center rounded-full px-2 py-1 text-xs", {
  variants: {
    variant: {
      default: "bg-bg-badge-default text-text-badge-default",
      live:    "bg-bg-badge-live text-text-badge-live",
      video:   "bg-bg-badge-video text-text-badge-video",
    },
    size: {
      sm: "px-1.5 text-xs",
      md: "px-2 text-sm",
    },
  },
});
```

## When a `*-variants.ts` File Is Justified

A separate variants file earns its existence when:

1. The same variant object is imported by **two or more** component files, OR
2. The component has **three or more variant axes** and the cva call would make the component file hard to read.

If neither is true, keep the classes in the component file.

## `cn()` Is Always Required Around Tailwind Class Strings

Wrap any conditional or composed class list in `cn()`. String concatenation and template literals will render `"false"`, `"undefined"`, or `"null"` as literal class names.

```typescript
// ❌ Don't
<div className={`base-class ${isActive && "active"}`} />

// ✅ Do
<div className={cn("base-class", isActive && "active")} />
```
