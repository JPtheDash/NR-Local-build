---
description: Icon component conventions — placement, naming, and props
globs: "**/components/**/*.{ts,tsx}"
alwaysApply: false
---

# Icon Component Conventions

## Location

All SVG icons live in `src/components/icons/`. Never put an icon inside a feature component's folder — icons are shared, not component-specific.

```
src/components/icons/
├── arrow-right.tsx
├── check.tsx
├── chevron-down.tsx
└── search.tsx        # ✅ not src/components/ui/input/search-icon.tsx
```

## Naming

Name the file and exported component to match the Figma icon name exactly. If the Figma icon is called "chevron-right", the file is `chevron-right.tsx` and the export is `ChevronRightIcon`.

```typescript
// ❌ Don't — mismatched or descriptive name
export const MagnifyingGlass = ...   // Figma calls it "search"
export const Cross2Icon = ...        // Figma calls it "cross"

// ✅ Do — matches Figma name
export const SearchIcon = ...
export const CrossIcon = ...
```

## Component Shape

Every icon component accepts `SVGProps<SVGSVGElement>` and includes `aria-hidden="true"` by default so it is invisible to screen readers. Do not invent custom prop types.

```typescript
import type { SVGProps } from "react";

export function ArrowRightIcon(props: Readonly<SVGProps<SVGSVGElement>>) {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path
        d="M5 12H19M19 12L12 5M19 12L12 19"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
```

Key points:

- Spread `{...props}` **after** defaults so callers can override `className`, `aria-hidden`, size, etc.
- Use `currentColor` for stroke/fill so the icon inherits text color from its parent.
- Keep the SVG paths exactly as exported from Figma — do not simplify or reconstruct them.
- Do not include a `title` element; icon meaning is conveyed by the surrounding context or a parent `aria-label`.
