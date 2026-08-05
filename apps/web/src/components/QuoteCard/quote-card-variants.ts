import { cva } from "class-variance-authority";

export type QuoteCardSize = "md" | "sm";

export const quoteTextVariants = cva("themelight text-text-base-primary", {
  variants: {
    size: {
      md: "heading-md-regular",
      sm: "heading-sm-regular",
    },
  },
  defaultVariants: {
    size: "md",
  },
});

export const quoteArticleRowVariants = cva("flex w-full min-w-0 items-start", {
  variants: {
    size: {
      md: "gap-3",
      sm: "gap-4",
    },
  },
  defaultVariants: {
    size: "md",
  },
});
