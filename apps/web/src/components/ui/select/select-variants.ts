import { cva } from "class-variance-authority";

import { cn } from "@/lib/cn";

// Matches the Input control's focus ring: a status-coloured dashed outline at a
// 4.5px offset (see inputControlVariants). Keeps the two form fields visually
// consistent when composed side by side (e.g. PhoneInput).
const selectFocusRing = cn(
  "focus-visible:outline-2 focus-visible:outline-offset-[4.5px] focus-visible:outline-dashed",
);

const selectTriggerBase = cn(
  "group/select flex h-10 w-full cursor-pointer items-center justify-between gap-2 rounded-sm border-[length:var(--border-width-thin)] border-solid bg-bg-input-default px-3 py-2 body-sm-regular text-text-input-base-selected outline-none motion-safe:transition-[color,background-color,border-color] motion-safe:duration-150",
  "data-placeholder:text-text-input-base-default hover:data-placeholder:text-text-input-base-hover",
  "disabled:pointer-events-none disabled:cursor-not-allowed disabled:border-border-input-disabled disabled:bg-bg-input-disabled disabled:text-text-input-base-disabled",
  selectFocusRing,
);

export const selectTriggerVariants = cva(selectTriggerBase, {
  variants: {
    status: {
      default: cn(
        "border-border-input-default",
        "hover:border-border-input-hover hover:bg-bg-input-hover",
        "data-[state=open]:border-border-input-focused",
        "focus-visible:outline-border-input-focused",
      ),
      error: cn(
        "border-border-input-error hover:border-border-input-error",
        "focus-visible:outline-border-input-error",
      ),
      success: cn(
        "border-border-input-success hover:border-border-input-success",
        "focus-visible:outline-border-input-success",
      ),
    },
  },
  defaultVariants: {
    status: "default",
  },
});

export const selectContentClassName = cn(
  "z-10 min-w-50 overflow-hidden rounded-base bg-bg-base-tertiary shadow-[0px_25px_50px_-12px_var(--box-shadow-2xl)]",
  "data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95",
  "data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95",
  // Respect reduced-motion: skip the enter/exit animation entirely.
  "motion-reduce:animate-none motion-reduce:data-[state=closed]:animate-none",
);

export const selectViewportClassName = cn("flex flex-col p-1");

export const selectLabelClassName = cn(
  "themelight label-lg-all-caps-regular flex items-center px-2 py-2.5 text-text-base-primary uppercase",
);

export const selectItemClassName = cn(
  "themelight relative flex w-full cursor-pointer select-none items-center gap-2 rounded-sm bg-bg-select-dropdown-unselected-default px-4 py-2.5 body-sm-regular text-text-base-primary outline-none",
  "data-highlighted:bg-bg-select-dropdown-unselected-hover",
  "data-[state=checked]:bg-bg-select-dropdown-selected-default data-highlighted:data-[state=checked]:bg-bg-select-dropdown-selected-hover",
  "data-disabled:pointer-events-none data-disabled:cursor-not-allowed data-disabled:opacity-50",
  // Radix drives keyboard/pointer focus of options via data-highlighted (roving
  // aria-activedescendant), not :focus-visible. Draw the DS dashed ring there so
  // the active option has a >=3:1 focus indicator (WCAG 2.4.7 / 1.4.11).
  "data-highlighted:outline-2 data-highlighted:-outline-offset-2 data-highlighted:outline-border-focus-outer data-highlighted:outline-dashed",
);

export const selectSeparatorClassName = cn(
  "my-1 h-px w-full shrink-0 bg-border-separator-default",
);
