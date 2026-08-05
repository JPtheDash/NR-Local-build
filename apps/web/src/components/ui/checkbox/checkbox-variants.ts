import { cva } from "class-variance-authority";
import type { VariantProps } from "class-variance-authority";

import { cn } from "@/lib/cn";

const focusRingClassName = cn(
  "focus-visible:shadow-[inset_0_0_0_2px_var(--colors-border-focus-inner)] focus-visible:outline-2 focus-visible:outline-offset-[4.5px] focus-visible:outline-(--colors-border-focus-outer) focus-visible:outline-dashed",
);

const controlBase = cn(
  "peer flex shrink-0 items-center justify-center border-solid",

  "border-[length:var(--border-width-thin)]",
);

/** Figma square checkbox — `size` 20px, `border/radius/base`. */
const interactiveUncheckedDefault = cn(
  "border-border-checkbox-default-default bg-bg-checkbox-default-default text-text-checkbox-icon-default-default",
  "enabled:hover:border-border-checkbox-default-hover enabled:hover:bg-bg-checkbox-default-hover enabled:hover:text-text-checkbox-icon-default-hover",
);

/** Figma circular checkbox — unchecked is border-only (no fill). */
const interactiveUncheckedCircular = cn(
  "border-border-checkbox-default-default bg-transparent text-text-checkbox-icon-default-default",
  "enabled:hover:border-border-checkbox-default-hover enabled:hover:bg-transparent enabled:hover:text-text-checkbox-icon-default-hover",
);

const interactiveChecked = cn(
  "data-[state=checked]:border-border-checkbox-checked-selected data-[state=checked]:bg-bg-checkbox-checked-default data-[state=checked]:text-text-checkbox-icon-checked-default",
  "enabled:hover:data-[state=checked]:border-border-checkbox-checked-hover enabled:hover:data-[state=checked]:bg-bg-checkbox-checked-hover enabled:hover:data-[state=checked]:text-text-checkbox-icon-checked-hover",
);

const interactiveIndeterminate = cn(
  "data-[state=indeterminate]:border-border-checkbox-default-default data-[state=indeterminate]:bg-bg-checkbox-default-default data-[state=indeterminate]:text-text-checkbox-icon-default-default",
  "enabled:hover:data-[state=indeterminate]:border-border-checkbox-default-hover enabled:hover:data-[state=indeterminate]:bg-bg-checkbox-default-hover enabled:hover:data-[state=indeterminate]:text-text-checkbox-icon-default-hover",
);

/** Figma checkbox disabled tokens (FigMagick → ds-theme). */
const disabledSurface = cn(
  "disabled:cursor-not-allowed disabled:border-border-checkbox-default-disabled disabled:bg-bg-checkbox-default-disabled disabled:text-text-checkbox-icon-default-disabled",
  "disabled:data-[state=checked]:border-border-checkbox-checked-disabled disabled:data-[state=checked]:bg-bg-checkbox-checked-disabled disabled:data-[state=checked]:text-text-checkbox-icon-checked-disabled",
  "disabled:data-[state=indeterminate]:border-border-checkbox-default-disabled disabled:data-[state=indeterminate]:bg-bg-checkbox-default-disabled disabled:data-[state=indeterminate]:text-text-checkbox-icon-default-disabled",
);

/** Figma checkbox read-only tokens (FigMagick → ds-theme). */
const readOnlySurface = cn(
  "aria-readonly:cursor-default aria-readonly:border-border-checkbox-default-read-only aria-readonly:bg-bg-checkbox-default-read-only aria-readonly:text-text-checkbox-icon-default-default",
  "aria-readonly:data-[state=checked]:border-border-checkbox-checked-read-only aria-readonly:data-[state=checked]:bg-bg-checkbox-checked-read-only aria-readonly:data-[state=checked]:text-text-checkbox-icon-checked-read-only aria-readonly:data-[state=checked]:opacity-[0.92]",
  "aria-readonly:data-[state=indeterminate]:border-border-checkbox-default-read-only aria-readonly:data-[state=indeterminate]:bg-bg-checkbox-default-read-only aria-readonly:data-[state=indeterminate]:text-text-checkbox-icon-default-default aria-readonly:data-[state=indeterminate]:opacity-[0.82]",
);

const sharedSurfaces = cn(
  interactiveChecked,
  interactiveIndeterminate,
  disabledSurface,
  readOnlySurface,
);

export const checkboxControlVariants = cva(
  cn(controlBase, sharedSurfaces, focusRingClassName),
  {
    variants: {
      variant: {
        default: cn(
          "size-5 rounded-base focus-visible:rounded-base",
          interactiveUncheckedDefault,
        ),
        circular: cn(
          "size-7 rounded-full focus-visible:rounded-full",
          interactiveUncheckedCircular,
        ),
        "circular-add": cn(
          "size-7 rounded-full focus-visible:rounded-full",
          interactiveUncheckedCircular,
        ),
        "circular-select": cn(
          "size-7 rounded-full focus-visible:rounded-full",
          interactiveUncheckedCircular,
        ),
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export type CheckboxVariant = NonNullable<
  VariantProps<typeof checkboxControlVariants>["variant"]
>;

/** Figma checkbox field: `spacing/2` gap between control and text. */
export const checkboxFieldClassName = cn("flex items-start gap-2");

/** Figma body/md/regular for supporting copy. */
export const checkboxDescriptionClassName = cn(
  "body-md-regular text-text-base-secondary",
);

/** Figma `colors/text/input/base/disabled` — value comes from ds-theme via FigMagick. */
export const checkboxDescriptionDisabledClassName = cn(
  "text-text-input-base-disabled",
);
