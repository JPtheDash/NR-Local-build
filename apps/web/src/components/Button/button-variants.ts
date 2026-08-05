import { cva } from "class-variance-authority";

import { cn } from "@/lib/cn";

export type ButtonVariant =
  | "primary"
  | "promotional"
  | "secondary"
  | "tertiary"
  | "icon-primary"
  | "icon-promotional"
  | "icon-secondary"
  | "icon-tertiary";

export type ButtonSize = "sm" | "md" | "lg";

const focusRingClassName = cn(
  "focus-visible:outline-2 focus-visible:outline-offset-[4.5px] focus-visible:outline-(--colors-border-focus-outer) focus-visible:outline-dashed",
);

/*
 * Canonical border-thin classes match the design tokens, but tailwind-merge strips them when combined with
 * label-italic text utilities on the same element. Arbitrary border widths using var(--border-width-thin)
 * preserve the same CSS without that merge conflict (including the tertiary bottom border).
 */
const primarySurface = cn(
  "rounded-sm border-[length:var(--border-width-thin)] border-solid border-border-button-primary-regular-default bg-bg-button-primary-regular-default text-text-button-primary-regular-base-default",
  "hover:border-border-button-primary-regular-hover hover:bg-bg-button-primary-regular-hover hover:text-text-button-primary-regular-base-hover",
  "active:border-border-button-primary-regular-active active:bg-bg-button-primary-regular-active active:text-text-button-primary-regular-base-active",
  "disabled:border-border-button-primary-regular-disabled disabled:bg-bg-button-primary-regular-disabled disabled:text-text-button-primary-regular-base-disabled",
  "focus-ring",
);

const promotionalSurface = cn(
  "rounded-sm border-[length:var(--border-width-thin)] border-solid border-border-button-primary-promotional-default bg-bg-button-primary-promotional-default text-text-button-primary-promotional-base-default",
  "hover:border-border-button-primary-promotional-hover hover:bg-bg-button-primary-promotional-hover hover:text-text-button-primary-promotional-base-hover",
  "active:border-border-button-primary-promotional-active active:bg-bg-button-primary-promotional-active active:text-text-button-primary-promotional-base-active",
  "disabled:border-border-button-primary-promotional-disabled disabled:bg-bg-button-primary-promotional-disabled disabled:text-text-button-primary-promotional-base-disabled",
  focusRingClassName,
);

const secondarySurface = cn(
  "rounded-sm border-[length:var(--border-width-thin)] border-solid border-border-button-secondary-default bg-bg-button-secondary-default text-text-button-secondary-base-default",
  "hover:border-border-button-secondary-hover hover:bg-bg-button-secondary-hover hover:text-text-button-secondary-base-hover",
  "active:border-border-button-secondary-active active:bg-bg-button-secondary-active active:text-text-button-secondary-base-active",
  "disabled:border-border-button-secondary-disabled disabled:bg-bg-button-secondary-disabled disabled:text-text-button-secondary-base-disabled",
  "focus-ring",
);

const tertiarySurface = cn(
  "rounded-none border-0 border-b-[length:var(--border-width-thin)] border-solid border-b-border-button-tertiary-default bg-bg-button-tertiary-default text-text-button-tertiary-base-default",
  "hover:border-b-border-button-tertiary-hover hover:bg-bg-button-tertiary-hover hover:text-text-button-tertiary-base-hover",
  "active:border-b-border-button-tertiary-active active:bg-bg-button-tertiary-active active:text-text-button-tertiary-base-active",
  "disabled:border-b-border-button-tertiary-disabled disabled:bg-bg-button-tertiary-disabled disabled:text-text-button-tertiary-base-disabled",
  focusRingClassName,
  "focus-visible:rounded-sm",
);

const iconPrimarySurface = cn(
  "shrink-0 gap-0 rounded-sm border-[length:var(--border-width-thin)] border-solid border-border-button-primary-regular-default bg-bg-button-primary-regular-default p-0 text-text-button-primary-regular-icon-default",
  "hover:border-border-button-primary-regular-hover hover:bg-bg-button-primary-regular-hover hover:text-text-button-primary-regular-icon-hover",
  "active:border-border-button-primary-regular-active active:bg-bg-button-primary-regular-active active:text-text-button-primary-regular-icon-active",
  "disabled:border-border-button-primary-regular-disabled disabled:bg-bg-button-primary-regular-disabled disabled:text-text-button-primary-regular-icon-disabled",
  "focus-ring",
);

const iconPromotionalSurface = cn(
  "shrink-0 gap-0 rounded-sm border-[length:var(--border-width-thin)] border-solid border-border-button-primary-promotional-default bg-bg-button-primary-promotional-default p-0 text-text-button-primary-promotional-icon-default",
  "hover:border-border-button-primary-promotional-hover hover:bg-bg-button-primary-promotional-hover hover:text-text-button-primary-promotional-icon-hover",
  "active:border-border-button-primary-promotional-active active:bg-bg-button-primary-promotional-active active:text-text-button-primary-promotional-icon-active",
  "disabled:border-border-button-primary-promotional-disabled disabled:bg-bg-button-primary-promotional-disabled disabled:text-text-button-primary-promotional-icon-disabled",
  focusRingClassName,
);

const iconSecondarySurface = cn(
  "shrink-0 gap-0 rounded-sm border-[length:var(--border-width-thin)] border-solid border-border-button-secondary-default bg-bg-button-secondary-default p-0 text-text-button-secondary-icon-default",
  "hover:border-border-button-secondary-hover hover:bg-bg-button-secondary-hover hover:text-text-button-secondary-icon-hover",
  "active:border-border-button-secondary-active active:bg-bg-button-secondary-active active:text-text-button-secondary-icon-active",
  "disabled:border-border-button-secondary-disabled disabled:bg-bg-button-secondary-disabled disabled:text-text-button-secondary-icon-disabled",
  "focus-ring",
);

const iconTertiarySurface = cn(
  "shrink-0 gap-0 rounded-sm border-0 bg-bg-button-tertiary-default p-0 text-text-button-tertiary-icon-default",
  "hover:bg-bg-button-tertiary-hover hover:text-text-button-tertiary-icon-hover",
  "active:bg-bg-button-tertiary-active active:text-text-button-tertiary-icon-active",
  "disabled:bg-bg-button-tertiary-disabled disabled:text-text-button-tertiary-icon-disabled",
  focusRingClassName,
  "focus-visible:rounded-sm",
);

export const buttonVariants = cva(
  "inline-flex shrink-0 cursor-pointer items-center justify-center group outline-none transition-[color,background-color,border-color,border-width,font-size,line-height,letter-spacing] duration-150 disabled:cursor-not-allowed [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg]:text-current",
  {
    variants: {
      variant: {
        primary: primarySurface,
        promotional: promotionalSurface,
        secondary: secondarySurface,
        tertiary: tertiarySurface,
        "icon-primary": iconPrimarySurface,
        "icon-promotional": iconPromotionalSurface,
        "icon-secondary": iconSecondarySurface,
        "icon-tertiary": iconTertiarySurface,
      },
      size: {
        sm: "body-xs-regular-italic",
        md: "body-sm-regular-italic",
        lg: "body-md-regular-italic",
      },
      fullWidth: {
        true: "",
        false: "",
      },
    },
    compoundVariants: [
      {
        variant: ["primary", "secondary", "promotional"],
        size: "sm",
        class: cn("h-(--size-button-height-sm) gap-1.5 px-2 py-0"),
      },
      {
        variant: ["primary", "secondary", "promotional"],
        size: "md",
        class: cn("gap-2 px-3 py-1"),
      },
      {
        variant: ["primary", "secondary", "promotional"],
        size: "lg",
        // eslint-disable-next-line better-tailwindcss/no-restricted-classes -- Design requires specific pixel size
        class: cn("gap-2 px-4 py-[5px]"),
      },
      {
        variant: "tertiary",
        size: "sm",
        // eslint-disable-next-line better-tailwindcss/no-restricted-classes -- Design requires specific pixel size
        class: cn("gap-1.5 px-0 py-[1.5px]"),
      },
      {
        variant: "tertiary",
        size: "md",
        // eslint-disable-next-line better-tailwindcss/no-restricted-classes -- Design requires specific pixel size
        class: cn("gap-2 px-0 py-[2.5px]"),
      },
      {
        variant: "tertiary",
        size: "lg",
        // eslint-disable-next-line better-tailwindcss/no-restricted-classes -- Design requires specific pixel size
        class: cn("gap-2 px-0 py-[1.5px]"),
      },
      {
        variant: "icon-primary",
        size: "sm",
        class: cn(
          "aspect-square size-button-height-sm [&_svg]:block [&_svg]:size-3",
        ),
      },
      {
        variant: "icon-primary",
        size: "md",
        class: cn(
          "aspect-square size-button-height-md [&_svg]:block [&_svg]:size-3",
        ),
      },
      {
        variant: "icon-primary",
        size: "lg",
        class: cn(
          "aspect-square size-button-height-lg [&_svg]:block [&_svg]:size-4",
        ),
      },
      {
        variant: "icon-promotional",
        size: "sm",
        class: cn(
          "aspect-square size-button-height-sm [&_svg]:block [&_svg]:size-3",
        ),
      },
      {
        variant: "icon-promotional",
        size: "md",
        class: cn(
          "aspect-square size-button-height-md [&_svg]:block [&_svg]:size-3",
        ),
      },
      {
        variant: "icon-promotional",
        size: "lg",
        class: cn(
          "aspect-square size-button-height-lg [&_svg]:block [&_svg]:size-4",
        ),
      },
      {
        variant: "icon-secondary",
        size: "sm",
        class: cn(
          "aspect-square size-button-height-sm [&_svg]:block [&_svg]:size-3",
        ),
      },
      {
        variant: "icon-secondary",
        size: "md",
        class: cn(
          "aspect-square size-button-height-md [&_svg]:block [&_svg]:size-3",
        ),
      },
      {
        variant: "icon-secondary",
        size: "lg",
        class: cn(
          "aspect-square size-button-height-lg [&_svg]:block [&_svg]:size-4",
        ),
      },
      {
        variant: "icon-tertiary",
        size: "sm",
        class: cn("aspect-square size-button-height-sm [&_svg]:block"),
      },
      {
        variant: "icon-tertiary",
        size: "md",
        class: cn("aspect-square size-button-height-md [&_svg]:block"),
      },
      {
        variant: "icon-tertiary",
        size: "lg",
        class: cn("aspect-square size-button-height-lg [&_svg]:block"),
      },
      {
        variant: ["primary", "promotional", "secondary", "tertiary"],
        fullWidth: true,
        class: cn("w-full"),
      },
      {
        variant: ["primary", "promotional", "secondary", "tertiary"],
        fullWidth: false,
        class: cn("w-fit"),
      },
    ],
    defaultVariants: {
      variant: "primary",
      size: "md",
      fullWidth: false,
    },
  },
);
