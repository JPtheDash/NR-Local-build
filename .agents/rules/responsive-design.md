---
description: Use Tailwind responsive prefixes for breakpoints — do not create separate desktop/mobile component trees
globs: "**/components/**/*.tsx"
alwaysApply: false
---

# Responsive Design — CSS First, Not Component Branching

## Rule

Design breakpoints are implemented with Tailwind responsive prefixes on a single component. Do not create separate components, render branches, or `cva` variant axes to represent different screen sizes.

```typescript
// ❌ Don't — separate components for mobile and desktop
export const FeaturedHero = (props: FeaturedHeroProps) => (
  <>
    <FeaturedHeroMobile {...props} />
    <FeaturedHeroDesktop {...props} />
  </>
);

// ❌ Don't — variant axis for screen size
export const heroVariants = cva("...", {
  variants: {
    layout: {
      mobile:  "flex flex-col",
      desktop: "grid grid-cols-12",
    },
  },
});

// ✅ Do — responsive prefixes on a single element
export const FeaturedHero = ({ ... }: FeaturedHeroProps) => (
  <section className="flex flex-col md:grid md:grid-cols-12 md:gap-6">
    ...
  </section>
);
```

## When Separate Rendering Is Justified

Conditional rendering across breakpoints is only acceptable when:

1. **Significantly different assets are needed** — e.g. a different image source per breakpoint that would otherwise cause a duplicate network request. Use `<source>` inside `<picture>` or `next/image`'s `sizes` prop before reaching for conditional rendering.
2. **The DOM structure is fundamentally incompatible** — e.g. a flat list on mobile becomes a carousel with a completely different accessibility tree on desktop. This should be rare.

In these cases, use CSS to show/hide (`hidden md:block` / `md:hidden`) rather than conditional JS rendering, so both trees are always in the DOM and accessible.

## Use `grid-standard` for Full-Width Block Components

Any component that spans the full page width — content packages, hero sections, feature blocks, and similar layout-level components — must use the `grid-standard` Tailwind utility on its container. This applies even when the component's content doesn't visually form a multi-column grid; `grid-standard` establishes the correct column structure, gutters, and max-width that keeps content aligned with the rest of the page.

UI components (buttons, badges, cards, form controls) do not use `grid-standard` — they are sized by their parent context.

```typescript
// ❌ Don't — full-width block with ad-hoc layout classes
export const FeaturedHeroContentPackage = ({ ... }: Props) => (
  <section className="mx-auto max-w-screen-xl px-4 md:px-8">
    <div className="flex flex-col md:flex-row gap-6">
      ...
    </div>
  </section>
);

// ✅ Do — grid-standard on the container, standard grid classes on children
export const FeaturedHeroContentPackage = ({ ... }: Props) => (
  <section className="grid-standard">
    <div className="col-span-12 md:col-span-8">
      ...
    </div>
    <aside className="col-span-12 md:col-span-4">
      ...
    </aside>
  </section>
);

// ✅ Do — each child placed directly in the grid with its own col-span-*
export const EditorsPicksPackage = ({ ... }: Props) => (
  <section className="grid-standard gap-y-10">
    <div className="col-span-12">...</div>
    <div className="col-span-12">...</div>
  </section>
);

// ❌ Don't — wrapping all children in a single col-span-12 and doing layout inside it
// This makes grid-standard a no-op; the wrapper is just escaping the grid immediately
export const EditorsPicksPackage = ({ ... }: Props) => (
  <section className="grid-standard">
    <div className="col-span-12 flex flex-col gap-10">
      <div>...</div>
      <div>...</div>
    </div>
  </section>
);

// ❌ Don't — use grid-standard only for the top level and then implement columns inside the col-span-12
export const EditorsPicksPackage = ({ ... }: Props) => (
  <section className="grid-standard">
    <div className="col-span-12">
      <div className="flex">
        <div className="flex-1">...</div>
        <div className="flex-1">...</div>
      </div>
    </div>
  </section>
);
```

Children of a `grid-standard` container use standard Tailwind column classes (`col-span-*`, `col-start-*`) to position themselves within the grid. Do not add custom margin, padding, or max-width to recreate alignment that the grid already provides.

## Reading Figma Breakpoints

When a Figma file shows "Mobile", "Tablet", and "Desktop" frames for the same component, those frames represent the responsive states of one component — not three separate components. Map them to Tailwind's `sm:`, `md:`, and `lg:` prefixes respectively unless the design spec says otherwise.
