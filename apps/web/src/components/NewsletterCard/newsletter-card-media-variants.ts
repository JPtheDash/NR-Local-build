import { cva } from "class-variance-authority";
import type { VariantProps } from "class-variance-authority";

import type { NewsletterCardSize } from "@/components/NewsletterCard/newsletter-card-variants";

/** Sized frame for CMS-provided cover images on newsletter cards. */
export const newsletterCardMediaFrameVariants = cva(
  "relative shrink-0 overflow-hidden rounded-sm bg-bg-card-magazine-secondary",
  {
    variants: {
      size: {
        // eslint-disable-next-line better-tailwindcss/no-restricted-classes -- Required pixel size to match designs
        lg: "size-[136px]",
        md: "size-20",
        sm: "size-16",
      },
    },
    defaultVariants: {
      size: "lg",
    },
  },
);

export const newsletterCardMediaDimensions = (size: NewsletterCardSize) => {
  if (size === "md") {
    return { width: 80, height: 80 };
  }
  if (size === "sm") {
    return { width: 64, height: 64 };
  }
  return { width: 136, height: 136 };
};

export type NewsletterCardMediaSize = NonNullable<
  VariantProps<typeof newsletterCardMediaFrameVariants>["size"]
>;
