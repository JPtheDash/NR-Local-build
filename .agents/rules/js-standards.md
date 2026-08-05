---
description: TypeScript/React/Next.js engineering standards — extends org-level Team Instructions
globs: **/*.{ts,tsx,js,jsx}
alwaysApply: true
---

# TypeScript / React / Next.js Engineering Standards

These rules extend the org-level Team Instructions with TypeScript, React, and Next.js-specific guidance.

---

## Functions

### Write Pure Functions

```typescript
// ❌ Don't
const Component = ({ title }) => {
  const checkTitle = () => /</.test(title); // closes over `title` from scope
  ...
};

// ✅ Do
const checkTitle = (title: string) => /</.test(title); // pure, module-scoped

const Component = ({ title }) => {
  const titleMayIncludeHTML = checkTitle(title);
  ...
};
```

---

## Code Organization

### No Barrel Files

No `index.ts` that only re-exports — this impairs tree-shaking and adds indirection when finding definitions. Import directly from the source file.

### Co-location Example

```
src/
└─ components/
   └─ Header/
      ├─ index.tsx          # component
      ├─ Header.stories.tsx # stories
      ├─ Header.test.tsx    # tests
      ├─ Header.styles.ts   # styles (if needed)
      └─ SubComponent.tsx   # sub-component (never deeper than 2 levels)
```

---

## Naming

### Name Things from Their Own Perspective

```typescript
// ❌ Don't — named from the caller's perspective
export const TitleBlock = ({ articleTitle }) => <h2>{articleTitle}</h2>;

// ✅ Do — named from the component's perspective
export const TitleBlock = ({ title }) => <h2>{title}</h2>;
```

---

## State Management

### Minimize State

Prefer `useReducer` over multiple `useState` calls when state values are co-dependent.

### No Placeholder State

Do not use `useState` to hold a stable callback or a no-op placeholder. Use `useCallback` for a stable function reference or `useRef` to capture the initial value.

```typescript
// ❌ Don't — useState holding a no-op that is never set
const [onPurchase] = useState<() => void>(() => () => {});

// ✅ Do — pass nothing (the prop is optional) or use useCallback/useRef
const onPurchase = useCallback(() => { ... }, [deps]);
```

### No Derivative State

```typescript
// ❌ Don't
const [displayName, setDisplayName] = useState(name.toUpperCase());

// ✅ Do
const displayName = name.toUpperCase();
```

---

## Components

### Use `Readonly<>` for Props

Wrap all component prop types in `Readonly<>`. Never add `readonly` modifiers to individual properties inside the wrapper — it is redundant.

```typescript
// ❌ Don't — manual readonly per property
type CardProps = {
  readonly title: string;
  readonly items: Item[];
};

// ❌ Don't — readonly inside Readonly<> is redundant
type CardProps = Readonly<{
  readonly title: string;
  readonly items: readonly Item[];
}>;

// ✅ Do — Readonly<> wrapper only; plain T[] inside is fine
type CardProps = Readonly<{
  title: string;
  items: Item[];
}>;
```

### Destructure Props in Parameters

Always destructure props directly in the function parameter list.

```typescript
// ❌ Don't
export const Card = (props: CardProps) => {
  const { title, description } = props;
  ...
};

// ✅ Do
export const Card = ({ title, description }: CardProps) => {
  ...
};
```

### No Sub-Render Functions

Do not write plain functions inside a component that receive arguments and return JSX, then call them in the render output. This is an anti-pattern — a React component is already a function that takes props and returns JSX. If a chunk of JSX is complex enough to extract, make it a proper component file.

```typescript
// ❌ Don't
const renderLoadMoreButton = () => showLoadMore ? <Button>Load more</Button> : null;
return <div>{renderLoadMoreButton()}</div>;

// ✅ Do — make it a real component in the same folder
// LoadMoreButton.tsx
export const LoadMoreButton = ({ onClick }: { onClick: () => void }) => (
  <Button onClick={onClick}>Load more</Button>
);
```

Sub-components must live inside the parent component's folder. Sub-component nesting must not exceed 2 levels deep. Sub-components do not need their own stories or tests.

### Named Exports Only — No Default Exports

Use a single named export per component. Default exports allow a component to be renamed at the import site, making codebase-wide search unreliable.

```typescript
// ❌ Don't
export default function MyComponent() { ... }

// ✅ Do
export const MyComponent = () => { ... };
```

### Props Must Be Explicitly Mapped — Avoid Spreading

Manually map props onto child components rather than spreading a JavaScript object. Only spread when building a passthrough wrapper that intentionally exposes the full interface of an underlying component (e.g., ShadCN-style).

Never spread a JavaScript object onto a native HTML tag unless the component type explicitly extends `HTMLAttributes`.

### No Mock Data in Production Code

Never include mock or placeholder data in a component or any production code path. Use Storybook stories for that.

### Every Component Needs a Story and a Test

Every component in `src/components/` must have:

- A Storybook story that exercises all props as args
- At least one test (fidelity determined by project requirements)

### Custom Hooks for Horizontal Reuse Only

Create a custom hook only when the same logic is needed by multiple components. Do not use a custom hook solely to abstract a single component's internal logic — a module-scoped function accomplishes the same goal without the extra indirection. A hook used in exactly one place is a signal it probably shouldn't be a hook.

---

## Rendering

### Server-First

Render as much as possible on the server. Validate that components are rendering where you think they are. Client components, `useEffect`, Suspense boundaries, and loading states can silently shift rendering to the client, causing layout shift and harming SEO.

### No Direct DOM Manipulation

Do not use `querySelector`, `getElementById`, or other DOM APIs to find or modify elements. Do not manually set HTML attributes on DOM nodes.

### Avoid `dangerouslySetInnerHTML`

Use a safe HTML parsing library instead. If `dangerouslySetInnerHTML` is absolutely required, the data source must be fully trusted and explicitly documented.

---

## Styling

### Always Use a Class Joining Utility for Dynamic Classes

Use `clsx` (or equivalent) whenever classnames are conditionally composed. Template literals and string concatenation will render `"false"`, `"undefined"`, or `"null"` as literal class names.

```typescript
// ❌ Don't
<div className={`base-class ${isActive && 'active'}`} />

// ✅ Do
<div className={clsx('base-class', isActive && 'active')} />
```

### Prefer CSS Over JavaScript for Presentation Logic

Do not use JavaScript for breakpoint detection, responsive layout logic, or device detection when CSS can handle it natively. JS-based layout detection fires after paint and causes flicker. The one exception: significant asset changes (e.g., different images per breakpoint) that would otherwise cause duplicate downloads.

---

## Accessibility

Accessibility is a baseline requirement, not an afterthought. All interactive elements must be keyboard-navigable and screen-reader-friendly. The ESLint jsx-a11y plugin is enforced — treat all a11y lint errors as blocking.

---

## Validate at System Boundaries

Use `@t3-oss/env-nextjs` with Zod to validate environment variables at build and runtime. Never read `process.env` directly — always go through the validated `env` object.

---

## Security

The `eslint-plugin-security` ruleset is enforced — treat all security lint errors as blocking.

---

## Import Style

- Use `import type` for type-only imports (`import type { Foo } from "..."` not `import { Foo } from "..."`).
- Use `@/*` path aliases for all imports within `src/` — never use deep relative paths like `../../../components/Foo`.
- Imports are auto-sorted by `eslint-plugin-simple-import-sort` — do not manually arrange them.
- Import directly from the source file, never through a barrel re-export.

---

## Code Quality Enforcement

All of the above is mechanically enforced via:

- **ESLint**: SonarJS, Unicorn, react-hooks, no-barrel-files, security, and others — zero warnings allowed
- **Prettier**: formatting is non-negotiable; run `yarn format:fix` before committing
- **Husky + lint-staged**: pre-commit hooks run Prettier and ESLint on every staged file
- **TypeScript strict mode**: no `any`, no non-null assertions, exhaustive switch checks

If a linter rule feels wrong for a specific case, discuss and update the shared config — do not suppress with an inline disable comment unless truly necessary, and always add a comment explaining why.
