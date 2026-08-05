import { cva } from "class-variance-authority";

import { cn } from "@/lib/cn";

export const navigationIconControlClassName = cn(
  "text-text-navigation-icon-default inline-flex size-4 shrink-0 items-center justify-center",
  "hover:text-text-navigation-base-hover",
  "focus-ring",
);

export const mobileMenuSectionHeadingClassName = cn("body-md-medium pb-0.5");

export const globalNavigationDesktopShellVariants = cva(
  "col-span-full flex w-full flex-col",
  {
    variants: {
      layout: {
        default: "pt-6 pb-px",
        scroll: "py-3",
      },
    },
    defaultVariants: {
      layout: "default",
    },
  },
);

export const globalNavigationHeaderVariants = cva(
  // The notch strip is padding rather than a top offset so the header's own
  // background fills it; --global-navigation-height carries the same inset so
  // pages keep reserving the full height. The 0px fallback keeps the value
  // usable in engines without env() support, where an invalid custom property
  // would drop pt-global-nav to 0 and slide page content under the header.
  "fixed inset-x-0 top-0 z-50 w-full pt-[env(safe-area-inset-top,0px)] text-text-navigation-base-default",
  {
    variants: {
      variant: {
        default: "bg-bg-header-primary",
        immersive: "themedark",
        overlay: "bg-transparent",
      },
      scrolled: {
        true: "bg-bg-header-primary border-border-separator-default border-b border-solid",
        false: "",
      },
    },
    defaultVariants: {
      variant: "default",
      scrolled: false,
    },
  },
);
