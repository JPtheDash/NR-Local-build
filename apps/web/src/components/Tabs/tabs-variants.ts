import { cn } from "@/lib/cn";

export type TabsVariant = "round" | "rectangular" | "underline";

// Round and rectangular render a surfaced trigger (pill/card chrome inside
// the button); underline is a bare link-style trigger with no inner surface.
export type TabsSurfaceVariant = Exclude<TabsVariant, "underline">;

const tabsListClassNameByVariant: Record<TabsVariant, string> = {
  round: cn("inline-flex items-center gap-1 rounded-base p-1"),
  rectangular: cn(
    "inline-flex items-center gap-(--spacing-2) rounded-base p-0",
  ),
  // overflow-x-auto keeps the row usable down to 320px viewports by
  // horizontal scroll instead of wrapping.
  underline: cn("flex gap-6 overflow-x-auto"),
};

export const getTabsListClassName = (variant: TabsVariant) =>
  tabsListClassNameByVariant[variant];

/** Native button reset; single inner child avoids flex gap + whitespace text-node width drift. */
export const tabsTriggerClassName = cn(
  "group m-0 inline-flex shrink-0 cursor-pointer appearance-none border-0 bg-transparent p-0 font-[inherit] transition-[color,background-color,box-shadow] duration-150",
  "focus-visible:rounded-full focus-visible:shadow-[inset_0_0_0_2px_var(--colors-border-focus-inner)] focus-visible:outline-2 focus-visible:outline-offset-[4.5px] focus-visible:outline-(--colors-border-focus-outer) focus-visible:outline-dashed",
  "disabled:pointer-events-none disabled:opacity-50",
);

// The active underline is a text decoration, not a border: decorations do
// not add to the box, so the scrollable tabs list never gains the sliver of
// vertical overflow that used to hide the line. pb-1 reserves room below the
// baseline for the offset decoration, which the overflow-x-auto list clips
// away at pb-0.5.
const underlineTabsTriggerClassName = cn(
  "m-0 inline-block cursor-pointer appearance-none border-0 bg-transparent p-0 font-[inherit]",
  "body-sm-regular whitespace-nowrap pb-1 no-underline",
  "decoration-1 underline-offset-6 text-text-navigation-base-default",
  "data-[state=active]:underline data-[state=active]:decoration-(--colors-border-navigation-selected) data-[state=active]:text-text-navigation-base-selected",
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--colors-border-focus-outer)",
  "disabled:pointer-events-none disabled:opacity-50",
);

export const getTabsTriggerClassName = (variant: TabsVariant) =>
  variant === "underline"
    ? underlineTabsTriggerClassName
    : tabsTriggerClassName;

/**
 * Figma .TabsTrigger surface (5605:5810): h spacing/9 (36px), px spacing/3-5, gap spacing/1-5.
 * Fixed height (not py-2-5) avoids 1.3333×12px line-height rounding to 35.99px in browsers.
 */
const tabsTriggerInnerClassNameByVariant: Record<TabsSurfaceVariant, string> = {
  round: cn(
    "inline-flex h-(--spacing-9) items-center justify-center gap-(--spacing-1-5) rounded-full px-(--spacing-3-5)",
    "bg-bg-tabs-default",
    "hover:bg-bg-tabs-hover",
    "active:bg-bg-tabs-active",
    "group-data-[state=active]:bg-bg-tabs-selected",
    "group-data-[state=active]:hover:bg-bg-tabs-selected",
    "group-data-[state=active]:active:bg-bg-tabs-selected",
    "group-data-[state=active]:shadow-[0px_4px_2px_var(--box-shadow-base),0px_1px_1px_var(--box-shadow-base)]",
  ),
  rectangular: cn(
    "inline-flex h-13 items-center justify-center gap-(--spacing-1-5) rounded-base px-(--spacing-2) py-(--spacing-1-5)",
    "bg-bg-card-default",
    "hover:bg-bg-tabs-hover",
    "active:bg-bg-tabs-active",
    "group-data-[state=active]:bg-bg-tabs-selected",
    "group-data-[state=active]:hover:bg-bg-tabs-selected",
    "group-data-[state=active]:active:bg-bg-tabs-selected",
  ),
};

const tabsTriggerCompactInnerClassName = cn(
  "inline-flex h-13 items-center justify-center gap-(--spacing-1-5) rounded-sm px-(--spacing-3-5) py-(--spacing-2-5)",
  "bg-bg-card-default",
  "hover:bg-bg-tabs-hover",
  "active:bg-bg-tabs-active",
  "group-data-[state=active]:bg-bg-tabs-selected",
  "group-data-[state=active]:hover:bg-bg-tabs-selected",
  "group-data-[state=active]:active:bg-bg-tabs-selected",
);

export const getTabsTriggerInnerClassName = (
  variant: TabsSurfaceVariant,
  compact = false,
) =>
  compact && variant === "rectangular"
    ? tabsTriggerCompactInnerClassName
    : tabsTriggerInnerClassNameByVariant[variant];

/**
 * Figma label (5416:79423): 69×16px for "Tab Label".
 * Browsers include ~2× sm-all-caps tracking in measured width vs Figma text bounds.
 */
const tabsTriggerLabelClassNameByVariant: Record<TabsSurfaceVariant, string> = {
  round: cn(
    "inline-block shrink-0 label-sm-all-caps-regular whitespace-nowrap",
    "me-[calc(-2.715*var(--letter-spacing-label-sm-all-caps))]",
    "text-text-tabs-base-default",
    "group-hover:text-text-tabs-base-hover",
    "group-active:text-text-tabs-base-active",
    "group-data-[state=active]:text-text-tabs-base-selected",
    "group-data-[state=active]:group-hover:text-text-tabs-base-selected",
    "group-data-[state=active]:group-active:text-text-tabs-base-selected",
  ),
  rectangular: cn(
    "inline-block shrink-0 label-lg-regular whitespace-nowrap",
    "text-text-tabs-base-default",
    "group-hover:text-text-tabs-base-hover",
    "group-active:text-text-tabs-base-active",
    "group-data-[state=active]:text-text-tabs-base-selected",
    "group-data-[state=active]:group-hover:text-text-tabs-base-selected",
    "group-data-[state=active]:group-active:text-text-tabs-base-selected",
  ),
};

const tabsTriggerCompactLabelClassName = cn(
  "inline-block shrink-0 label-sm-all-caps-regular whitespace-nowrap",
  "text-text-tabs-base-default",
  "group-hover:text-text-tabs-base-hover",
  "group-active:text-text-tabs-base-active",
  "group-data-[state=active]:text-text-tabs-base-selected",
  "group-data-[state=active]:group-hover:text-text-tabs-base-selected",
  "group-data-[state=active]:group-active:text-text-tabs-base-selected",
);

export const getTabsTriggerLabelClassName = (
  variant: TabsSurfaceVariant,
  compact = false,
) =>
  compact && variant === "rectangular"
    ? tabsTriggerCompactLabelClassName
    : tabsTriggerLabelClassNameByVariant[variant];

export const tabsTriggerImageClassName = cn(
  "relative size-(--spacing-10) shrink-0 overflow-hidden rounded-sm",
);

export const tabsTriggerIconWrapperClassName = cn(
  "inline-flex size-icon-sm shrink-0 items-center justify-center",
  "text-text-tabs-icon-default",
  "group-hover:text-text-tabs-icon-hover",
  "group-active:text-text-tabs-icon-active",
  "group-data-[state=active]:text-text-tabs-icon-selected",
  "group-data-[state=active]:group-hover:text-text-tabs-icon-selected",
  "group-data-[state=active]:group-active:text-text-tabs-icon-selected",
);
