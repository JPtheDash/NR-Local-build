---
description: When and how to write code comments — default to none, only add when the WHY is non-obvious
globs: "**/*.{ts,tsx,js,jsx}"
alwaysApply: false
---

# Code Comments

## Default: Write No Comments

Well-named functions, variables, and components are self-documenting. If the code is clear, a comment restating it is noise. When in doubt, leave it out.

## When a Comment Is Warranted

Add a comment only when the **why** behind the code would not be obvious to a future reader:

- A hidden constraint or external requirement that isn't visible in the code itself
- A subtle invariant that must hold for correctness and would be easy to violate
- A deliberate choice that looks wrong but is intentional (e.g. a workaround for a third-party library bug — cite the issue URL)
- Non-obvious performance or security reasoning

```typescript
// ✅ Warranted — the why is invisible without the comment
// Radix's Dialog.Portal renders outside the React tree, so context
// providers must be re-supplied here or they won't reach modal content.
<ThemeProvider>
  <Dialog.Portal>...</Dialog.Portal>
</ThemeProvider>

// ✅ Warranted — deliberate non-obvious choice with external reference
// navigator.sendBeacon() is used instead of fetch() so the request
// survives page unload. https://developer.mozilla.org/en-US/docs/Web/API/Navigator/sendBeacon
navigator.sendBeacon(url, payload);
```

## What a Comment Must Never Do

### Restate what the code already says

```typescript
// ❌ Don't — duplicates the code
// Map over items and return JSX
items.map((item) => <Item key={item.id} {...item} />)

// ❌ Don't — describes the caller or the task
// Used by the FeaturedHero component
export const buildImageUrl = ...
```

### Reference Figma frames

Never include Figma frame names, node IDs, or URLs in a comment. Figma links go in the PR description or ticket, not in the code. The component name already conveys what it is.

```typescript
// ❌ Don't
// Figma: https://www.figma.com/design/abc123/...?node-id=456
// See Figma frame "Card / Video / Default"
export const VideoCard = ...
```

### Act as a section divider or table of contents

```typescript
// ❌ Don't — organisational headers in a component file
// ---- Helpers ----
// ---- Render ----
```

If a file needs a table of contents, it is too large. Split it.

## Comment Length

One short line maximum. If an explanation requires multiple sentences, the code likely needs to be refactored or the documentation belongs in a README or ADR, not inline.

## If You Struggle to Write the Comment, That's a Signal

Difficulty explaining a piece of code usually means the code itself is too complex. Refactor first; then check whether a comment is still needed.
