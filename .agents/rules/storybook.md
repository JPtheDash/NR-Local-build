---
description: Storybook story authoring conventions — actual components, no mock JSX, no redundant config
globs: "**/*.stories.{ts,tsx}"
alwaysApply: false
---

# Storybook Story Standards

## Use Actual Components — No Duplicated JSX

Stories must render actual components, not inline JSX that duplicates a component's output. If a component is hard to use directly (e.g. an async RSC used as a slot), see the RSC section below.

```typescript
// ❌ Don't — duplicating the component's markup inline
pricingSlot: (
  <div className="flex items-center gap-2">
    <span className="heading-md-regular">$1/week</span>
  </div>
);

// ✅ Do — use the actual component
pricingSlot: <PlanCardPricingDisplay price="$1/week" />;
```

## Async RSC Slots — Wrap with Suspense

When a slot prop is filled by an async React Server Component, wrap it in `Suspense` with a skeleton fallback. Do not hardcode the data that the RSC would fetch — pass the ID and let the component fetch it via the mock API.

```typescript
// ❌ Don't — hardcoding fetched data in the story
pricingSlot: <PlanCardPricingDisplay price="$1/week" discountPrice="$2.50/week" />;

// ✅ Do — use the server component; mock API handles the data
pricingSlot: (
  <Suspense fallback={<PlanCardPricingSkeleton />}>
    <PlanCardPricingServer planId={plan.id} />
  </Suspense>
);
```

This requires the Storybook Vite config to alias any server-only modules (e.g. `next-i18next/server`) to compatible shims.

## Don't Specify `render` If It Just Passes Args

Only use a `render` function when it meaningfully transforms the args — for example, wrapping the component in a fixed-width frame. A render that only forwards args to the component is redundant; Storybook does this automatically.

```typescript
// ❌ Don't
export const Default: Story = {
  args: { title: "Hello" },
  render: (args) => <MyComponent {...args} />,
};

// ✅ Do
export const Default: Story = {
  args: { title: "Hello" },
};
```

## Don't Set `layout` Unless the Story Needs It

Only set `parameters.layout` when a story genuinely requires a specific canvas layout (e.g. `"fullscreen"` for a page-level component). Omit it for component-level stories — the default layout is appropriate.

```typescript
// ❌ Don't — unnecessary for a card component
const meta = {
  parameters: { layout: "centered" },
} satisfies Meta<typeof PlanCard>;

// ✅ Do — only set it for full-page stories
const meta = {
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof SubscriptionLandingPage>;
```
