import { cva } from "class-variance-authority";

import { cn } from "@/lib/cn";

export type CarouselNavSize = "sm" | "md" | "lg";

const focusRingClassName = cn(
  "focus-visible:rounded-full focus-visible:shadow-[inset_0_0_0_2px_var(--colors-border-focus-inner)] focus-visible:outline-2 focus-visible:outline-offset-[4.5px] focus-visible:outline-(--colors-border-focus-outer) focus-visible:outline-dashed",
);

/* eslint-disable better-tailwindcss/enforce-canonical-classes -- border width uses design-token var */
const carouselNavButtonBaseClassName = cn(
  "inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full border-[length:var(--border-width-thin)] border-solid border-border-carousel-default bg-bg-carousel-default text-text-carousel-default backdrop-blur-[10px] transition-[color,background-color,border-color,opacity] duration-150 disabled:cursor-not-allowed disabled:opacity-50",
  "hover:border-border-carousel-hover hover:bg-bg-carousel-hover hover:text-text-carousel-hover",
  "disabled:border-border-carousel-disabled disabled:bg-bg-carousel-disabled disabled:text-text-carousel-disabled",
  "[&_svg]:pointer-events-none [&_svg]:size-(--size-icon-md) [&_svg]:shrink-0",
  focusRingClassName,
);
/* eslint-enable better-tailwindcss/enforce-canonical-classes */

export const carouselNavButtonVariants = cva(carouselNavButtonBaseClassName, {
  variants: {
    size: {
      sm: "size-8 p-0",
      md: "p-3",
      lg: "p-3.5",
    },
  },
  defaultVariants: {
    size: "md",
  },
});
