import { cn } from "@/lib/cn";
import { cva } from "class-variance-authority";

export const primaryNavDropdownCloseDelayMs = 200;

export const primaryNavHorizontalRowClassName = cn(
  "flex w-full min-h-10 items-center gap-6",
);

export const primaryNavMenuToggleSlotClassName = cn(
  "inline-flex size-8 shrink-0 items-center justify-center",
);

export const primaryNavDropdownPanelVariants = cva("w-max", {
  variants: {
    dropdownAlign: {
      start: "left-0",
      end: "right-0 left-auto",
    },
  },
  defaultVariants: {
    dropdownAlign: "start",
  },
});

export type PrimaryNavVerticalAppearance = "navigation" | "content";

export const primaryNavVerticalTriggerVariants = cva(
  "group flex w-full cursor-pointer items-center justify-between gap-2 py-0.5 focus-ring",
  {
    variants: {
      appearance: {
        navigation: "body-sm-regular text-text-navigation-base-default",
        content: "body-sm-regular",
      },
    },
    defaultVariants: {
      appearance: "navigation",
    },
  },
);

export const primaryNavVerticalNestedLinkVariants = cva("focus-ring", {
  variants: {
    appearance: {
      navigation: "body-xs-regular text-text-navigation-base-default",
      content: "body-sm-regular",
    },
  },
  defaultVariants: {
    appearance: "navigation",
  },
});

export const primaryNavVerticalTopLevelLinkVariants = cva(
  "flex w-full items-center border-b border-transparent py-0.5 focus-ring",
  {
    variants: {
      appearance: {
        navigation: "body-sm-regular text-text-navigation-base-default",
        content: "body-sm-regular",
      },
    },
    defaultVariants: {
      appearance: "navigation",
    },
  },
);
