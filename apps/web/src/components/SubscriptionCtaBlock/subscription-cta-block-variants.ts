import { cva } from "class-variance-authority";

import { cn } from "@/lib/cn";

export type { SubscriptionCtaBlockSize } from "@/components/SubscriptionCtaBlock/subscription-cta-block.constants";

export const subscriptionCtaImageFrameVariants = cva("relative shrink-0", {
  variants: {
    size: {
      // eslint-disable-next-line better-tailwindcss/no-restricted-classes -- Figma medium illustration width (subscriptionCtaImageWidths.medium)
      medium: "w-[172px]",
      // eslint-disable-next-line better-tailwindcss/no-restricted-classes -- Figma small illustration width (subscriptionCtaImageWidths.small)
      small: "w-[122px]",
    },
  },
  defaultVariants: {
    size: "medium",
  },
});

export const subscriptionCtaLayoutVariants = cva("flex w-full min-w-0", {
  variants: {
    size: {
      medium: "flex-col items-center gap-6",
      small: "items-start justify-center gap-4",
    },
  },
  defaultVariants: {
    size: "medium",
  },
});

export const subscriptionCtaCopyClassName = cn(
  "themelight heading-sm-regular text-text-base-primary w-full min-w-0",
);
