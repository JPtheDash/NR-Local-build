import { cva } from "class-variance-authority";
import type { VariantProps } from "class-variance-authority";

import { cn } from "@/lib/cn";

export const newsletterCardShellVariants = cva(
  [
    "group/card relative flex w-full flex-col items-start rounded-sm",
    "bg-bg-card-default motion-safe:transition-colors motion-safe:duration-150",
    "has-[[data-newsletter-select]:focus-visible]:shadow-[inset_0_0_0_2px_var(--colors-border-focus-inner)]",
    "has-[[data-newsletter-select]:focus-visible]:outline-2",
    "has-[[data-newsletter-select]:focus-visible]:outline-offset-[4.5px]",
    "has-[[data-newsletter-select]:focus-visible]:outline-(--colors-border-focus-outer)",
    "has-[[data-newsletter-select]:focus-visible]:outline-dashed",
  ],
  {
    variants: {
      size: {
        lg: "gap-8 p-8",
        md: "gap-6 p-8",
        sm: "gap-6 p-5",
      },
    },
    defaultVariants: {
      size: "lg",
    },
  },
);

export const newsletterCardTitleVariants = cva(
  "w-full group-hover/card:underline",
  {
    variants: {
      size: {
        lg: "heading-md-regular",
        md: "heading-md-regular",
        sm: "heading-sm-regular min-w-0",
      },
    },
    defaultVariants: {
      size: "lg",
    },
  },
);

export const newsletterCardContentVariants = cva(
  "relative z-2 flex w-full flex-col items-start",
  {
    variants: {
      size: {
        lg: "gap-8",
        md: "gap-6",
        sm: "gap-6",
      },
    },
    defaultVariants: {
      size: "lg",
    },
  },
);

export const newsletterCardFrequencyBadgeClassName = cn("px-1.5 py-0.5");

export const newsletterCardTypingRingClassName = cn(
  "ring-1",
  "ring-border-input-focused",
);

export type NewsletterCardSize = NonNullable<
  VariantProps<typeof newsletterCardShellVariants>["size"]
>;
