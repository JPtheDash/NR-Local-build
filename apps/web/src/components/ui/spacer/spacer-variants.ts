import { cva } from "class-variance-authority";

export const spacerSizeVariants = {
  xl: "h-20",
  lg: "h-16",
  md: "h-14",
  sm: "h-12",
  xs: "h-8",
} as const;

export type SpacerSize = keyof typeof spacerSizeVariants;

export const spacerVariants = cva("w-full shrink-0", {
  variants: {
    size: spacerSizeVariants,
  },
  defaultVariants: {
    size: "xl",
  },
});
